import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import type { AddressInfo } from "node:net";

test("HTTP reads enforce per-browser windows, revocation and admin separation", async t => {
  Object.assign(process.env, {
    NODE_ENV: "test",
    DATABASE_URL: "mysql://test:test@127.0.0.1:1/swiftboxies_test",
    PORT: "9000",
    CORS_ORIGIN: "http://localhost:5173",
    ADMIN_EMAIL: "admin@example.com",
    ADMIN_PASSWORD: "test-password",
    AUTH_SECRET: "test-secret-000000000000000000000000",
    INBOUND_WEBHOOK_SECRET: "test-secret-000000000000000000000000",
    LOG_LEVEL: "fatal"
  });
  const { default: prisma } = await import("../src/configs/prisma");
  const { default: app } = await import("../src/app");
  const { publishMailboxEvent } =
    await import("../src/services/inbox-events.service");
  const { cleanupRetainedData } =
    await import("../src/services/cleanup.service");
  const address = "test@example.com";
  const mailbox = {
    id: 1,
    address,
    localPart: "test",
    domain: { id: 1, name: "example.com" }
  };
  const past = new Date(Date.now() - 1000);
  const stored = new Map<
    string,
    {
      id: number;
      mailboxId: number;
      mailbox: typeof mailbox;
      startedAt: Date;
      expiresAt: Date;
    }
  >();
  const messages = [
    { id: 1, mailboxId: 1, receivedAt: past },
    { id: 2, mailboxId: 1, receivedAt: new Date() }
  ];
  let lookups = 0;
  let sessionId = 0;
  let addressCreated = false;
  // Prisma delegates expose methods through a Proxy, not property descriptors.
  function stub(
    delegate: object,
    name: string,
    implementation: (...args: never[]) => unknown
  ) {
    Object.defineProperty(delegate, name, {
      configurable: true,
      value: implementation
    });
    t.after(() => {
      Reflect.deleteProperty(delegate, name);
    });
  }
  stub(prisma.setting, "findMany", async () => []);
  stub(prisma.domain, "findFirst", async () => mailbox.domain);
  stub(prisma.mailbox, "findUnique", async () =>
    ++lookups <= 2 ? null : mailbox
  );
  stub(prisma.mailbox, "create", async () => {
    if (addressCreated)
      throw Object.assign(new Error("unique address"), { code: "P2002" });
    addressCreated = true;
    return mailbox;
  });
  stub(
    prisma.inboxSession,
    "create",
    async ({
      data
    }: {
      data: { tokenHash: string; startedAt: Date; expiresAt: Date };
    }) => {
      const session = {
        id: ++sessionId,
        mailboxId: 1,
        mailbox,
        startedAt: data.startedAt,
        expiresAt: data.expiresAt
      };
      stored.set(data.tokenHash, session);
      return session;
    }
  );
  type SessionFilter = {
    where: { tokenHash: string; mailbox: { address: string } };
  };
  stub(prisma.inboxSession, "findFirst", async ({ where }: SessionFilter) =>
    where.mailbox.address === address
      ? (stored.get(where.tokenHash) ?? null)
      : null
  );
  stub(prisma.inboxSession, "deleteMany", async ({ where }: SessionFilter) => ({
    count:
      where.mailbox.address === address && stored.delete(where.tokenHash)
        ? 1
        : 0
  }));

  type MessageFilter = {
    id?: number;
    mailboxId: number;
    receivedAt?: { gt: Date; lt: Date };
  };
  const filterMessages = ({ where }: { where: MessageFilter }) =>
    messages.filter(
      item =>
        item.mailboxId === where.mailboxId &&
        (where.id === undefined || where.id === item.id) &&
        (!where.receivedAt ||
          (item.receivedAt > where.receivedAt.gt &&
            item.receivedAt < where.receivedAt.lt))
    );
  stub(prisma.message, "findMany", async (args: { where: MessageFilter }) =>
    filterMessages(args)
  );
  stub(
    prisma.message,
    "findFirst",
    async (args: { where: MessageFilter }) => filterMessages(args)[0] ?? null
  );

  const server = app.listen(0, "127.0.0.1");
  const sse = new AbortController();
  t.after(async () => {
    sse.abort();
    server.closeAllConnections();
    await new Promise<void>(resolve => server.close(() => resolve()));
  });
  await once(server, "listening");
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  const path = `${base}/mailboxes/${encodeURIComponent(address)}`;
  const headers = (token: string) => ({ "X-Inbox-Token": token });
  const open = () =>
    fetch(`${base}/mailboxes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ localPart: "test" })
    });
  const starts = await Promise.all([open(), open()]);
  assert.deepEqual(
    starts.map(res => res.status),
    [201, 201]
  );
  const [{ data: a }, { data: b }] = await Promise.all(
    starts.map(res => res.json())
  );
  assert.equal(a.mailboxId, b.mailboxId);
  assert.notEqual(a.token, b.token);
  assert.ok(
    [...stored.keys()].every(hash => hash !== a.token && hash !== b.token)
  );
  const sessions = [...stored.values()];
  sessions.find(session => session.id === b.id)!.startedAt = new Date(
    past.getTime() + 500
  );
  sessions.find(session => session.id === a.id)!.startedAt = new Date(
    past.getTime() - 1000
  );

  assert.equal((await fetch(`${path}/messages`)).status, 401);
  assert.equal((await fetch(`${path}/events`)).status, 401);
  assert.equal(
    (await fetch(`${path}/messages`, { headers: headers("f".repeat(64)) }))
      .status,
    410
  );
  assert.equal(
    (
      await fetch(`${base}/mailboxes/other@example.com/messages`, {
        headers: headers(a.token)
      })
    ).status,
    410
  );
  const inbox = async (token: string) =>
    (
      await (
        await fetch(`${path}/messages`, { headers: headers(token) })
      ).json()
    ).data.map((item: { id: number }) => item.id);
  assert.deepEqual(await inbox(a.token), [1, 2]);
  assert.deepEqual(await inbox(b.token), [2]);
  const old = `${base}/messages/1?mailboxAddress=${encodeURIComponent(address)}`;
  assert.equal((await fetch(old, { headers: headers(b.token) })).status, 404);
  assert.equal((await fetch(old, { headers: headers(a.token) })).status, 200);
  assert.equal(
    (await fetch(old, { method: "DELETE", headers: headers(a.token) })).status,
    401
  );

  const stream = await fetch(`${path}/events`, {
    headers: headers(b.token),
    signal: sse.signal
  });
  assert.equal(stream.status, 200);
  const reader = stream.body!.getReader();
  await reader.read();
  publishMailboxEvent(1, {
    type: "message",
    receivedAt: messages[1].receivedAt.toISOString()
  });
  const event = await Promise.race([
    reader.read().then(({ value }) => new TextDecoder().decode(value)),
    new Promise<string>(resolve => setTimeout(() => resolve(""), 1500).unref())
  ]);
  assert.match(event, /data: \{"type":"message"\}/);
  sse.abort();
  assert.equal((await fetch(path, { headers: headers(a.token) })).status, 200);
  assert.equal(
    (
      await fetch(`${path}/session`, {
        method: "DELETE",
        headers: headers(a.token)
      })
    ).status,
    200
  );
  assert.equal((await fetch(path, { headers: headers(a.token) })).status, 410);
  assert.deepEqual(await inbox(b.token), [2]);
  sessions.find(session => session.id === b.id)!.expiresAt = new Date(0);
  assert.equal(
    (await fetch(`${path}/messages`, { headers: headers(b.token) })).status,
    410
  );

  const login = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD
    })
  });
  const cookie = login.headers.get("set-cookie")!.split(";")[0];
  let lastRun = 0;
  const tx = {
    $queryRaw: async () => [{ id: 1 }],
    $executeRaw: async () => 1,
    setting: {
      findUniqueOrThrow: async () => ({ value: lastRun }),
      update: async ({ data }: { data: { value: number } }) => {
        lastRun = data.value;
      }
    },
    mailbox: { update: async () => mailbox },
    inboxSession: {
      findMany: async () =>
        [...stored.values()].filter(session => session.expiresAt <= new Date()),
      deleteMany: async ({ where }: { where: { id: { in: number[] } } }) => {
        let count = 0;
        for (const [key, session] of stored) {
          if (where.id.in.includes(session.id) && stored.delete(key))
            count += 1;
        }
        return { count };
      }
    },
    message: {
      create: async ({ data }: { data: { receivedAt: Date } }) => {
        const message = { id: 3, mailboxId: 1, receivedAt: data.receivedAt };
        messages.push(message);
        return message;
      },
      count: async () => 3,
      findMany: async ({ where }: { where: { receivedAt: { lt: Date } } }) =>
        messages.filter(item => item.receivedAt < where.receivedAt.lt),
      deleteMany: async ({ where }: { where: { id: { in: number[] } } }) => {
        const before = messages.length;
        for (let i = messages.length - 1; i >= 0; i -= 1) {
          if (where.id.in.includes(messages[i].id)) messages.splice(i, 1);
        }
        return { count: before - messages.length };
      }
    }
  };
  stub(
    prisma,
    "$transaction",
    async (callback: (client: typeof tx) => unknown) => callback(tx)
  );
  const inbound = await fetch(`${base}/inbound/cloudflare`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Inbound-Secret": process.env.INBOUND_WEBHOOK_SECRET!
    },
    body: JSON.stringify({
      to: address,
      from: "sender@example.com",
      textBody: "Mail without a session"
    })
  });
  assert.equal((await inbound.json()).data.accepted, true);
  const archive = await fetch(`${path}/admin/messages`, {
    headers: { Cookie: cookie }
  });
  assert.deepEqual(
    (await archive.json()).data.map((item: { id: number }) => item.id),
    [1, 2, 3]
  );
  const next = await (await open()).json();
  assert.deepEqual(await inbox(next.data.token), []);
  messages[0].receivedAt = new Date(0);
  const manual = await fetch(`${base}/cleanup/run`, {
    method: "POST",
    headers: { Cookie: cookie }
  });
  assert.equal(manual.status, 200);
  const cleanup = (await manual.json()).data;
  assert.equal(cleanup.deletedSessions, 1);
  assert.equal(cleanup.deletedMessages, 1);
  assert.equal(await cleanupRetainedData(true), null);
  assert.equal(
    (await fetch(path, { headers: headers(next.data.token) })).status,
    200
  );
});
