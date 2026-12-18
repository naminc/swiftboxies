import { Request, Response } from "express";
import { STATUS_CODES } from "../constants/status-codes";
import {
  subscribeToMailboxEvents,
  type MailboxEvent
} from "../services/inbox-events.service";
import {
  ensureMailboxAddress,
  deleteAllMailboxes,
  deleteMailboxForAdmin,
  listMailboxes,
  listMailboxMessagesForAdmin
} from "../services/mailbox.service";
import {
  closeInboxSession,
  listSessionMessages,
  renewInboxSession,
  requireInboxSession,
  startInboxSession
} from "../services/inbox-session.service";
import { isSessionMessageVisible } from "../utils/mailbox-session";
import { ApiError } from "../utils/api-error";
import { ApiResponse } from "../utils/api-response";
import { AsyncHandler } from "../utils/async-handler";
import { getStringParam } from "../utils/params";
import {
  addressSchema,
  createMailboxSchema,
  deleteAllMailboxesSchema,
  renewMailboxSchema
} from "../validators/mailbox.validators";

function getAddressParam(req: Request) {
  const value = getStringParam(req, "address", "Invalid mailbox address");

  const result = addressSchema.safeParse(value);

  if (!result.success) {
    throw ApiError.badRequest(
      "Invalid mailbox address",
      result.error.flatten()
    );
  }

  return result.data;
}

export const postMailbox = AsyncHandler(async (req: Request, res: Response) => {
  const result = createMailboxSchema.safeParse(req.body);

  if (!result.success) {
    throw ApiError.validation(
      "Invalid mailbox payload",
      result.error.flatten()
    );
  }

  const isAdmin = Boolean(res.locals.admin);

  const mailbox = await ensureMailboxAddress(result.data, { isAdmin });
  const session = await startInboxSession(
    mailbox.id,
    result.data.expiresInMinutes
  );

  return ApiResponse.created(res, "Inbox session opened", session);
});

export const getMailboxes = AsyncHandler(
  async (_req: Request, res: Response) => {
    const mailboxes = await listMailboxes(res.locals.query);

    return ApiResponse.ok(res, "Mailboxes fetched", mailboxes);
  }
);

export const getMailbox = AsyncHandler(async (req: Request, res: Response) => {
  const address = getAddressParam(req);
  const session = await requireInboxSession(address, req.get("X-Inbox-Token"));

  return ApiResponse.ok(res, "Inbox session fetched", session);
});

export const patchMailboxRenew = AsyncHandler(
  async (req: Request, res: Response) => {
    const result = renewMailboxSchema.safeParse(req.body ?? {});

    if (!result.success) {
      throw ApiError.validation(
        "Invalid renew mailbox payload",
        result.error.flatten()
      );
    }

    const address = getAddressParam(req);
    const session = await renewInboxSession(
      address,
      req.get("X-Inbox-Token"),
      result.data.expiresInMinutes
    );

    return ApiResponse.ok(res, "Inbox session renewed", session);
  }
);

export const removeInboxSession = AsyncHandler(
  async (req: Request, res: Response) => {
    await closeInboxSession(getAddressParam(req), req.get("X-Inbox-Token"));
    return ApiResponse.ok(res, "Inbox session closed", null);
  }
);

export const removeAdminMailbox = AsyncHandler(
  async (req: Request, res: Response) => {
    await deleteMailboxForAdmin(getAddressParam(req));
    return ApiResponse.Success(res, "Mailbox deleted", null, STATUS_CODES.OK);
  }
);

export const removeAllMailboxes = AsyncHandler(
  async (req: Request, res: Response) => {
    const result = deleteAllMailboxesSchema.safeParse(req.body);

    if (!result.success) {
      throw ApiError.validation(
        "Invalid delete all mailboxes payload",
        result.error.flatten()
      );
    }

    return ApiResponse.ok(
      res,
      "All mailboxes deleted",
      await deleteAllMailboxes()
    );
  }
);

export const getMailboxMessages = AsyncHandler(
  async (req: Request, res: Response) => {
    const address = getAddressParam(req);
    const messages = await listSessionMessages(
      address,
      req.get("X-Inbox-Token")
    );

    return ApiResponse.ok(res, "Mailbox messages fetched", messages);
  }
);

const SSE_HEARTBEAT_MS = 30_000;

export const getMailboxEvents = AsyncHandler(
  async (req: Request, res: Response) => {
    const address = getAddressParam(req);
    const token = req.get("X-Inbox-Token");
    const session = await requireInboxSession(address, token);

    res.writeHead(STATUS_CODES.OK, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-store, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no"
    });

    res.write("retry: 5000\n\n");

    const close = () => {
      if (!res.writableEnded && !res.destroyed) res.end();
    };
    const checkAndSend = async (event?: MailboxEvent) => {
      try {
        const current = await requireInboxSession(address, token);
        if (res.writableEnded || res.destroyed) return;
        if (!event) {
          res.write(": heartbeat\n\n");
        } else if (
          isSessionMessageVisible(current, new Date(event.receivedAt))
        ) {
          res.write(`data: ${JSON.stringify({ type: "message" })}\n\n`);
        }
      } catch {
        close();
      }
    };
    const unsubscribe = subscribeToMailboxEvents(session.mailboxId, event => {
      if (new Date(event.receivedAt) > session.startedAt)
        void checkAndSend(event);
    });
    const heartbeat = setInterval(() => void checkAndSend(), SSE_HEARTBEAT_MS);
    // A renewed client reconnects with the new deadline.
    const expiryTimer = setTimeout(
      close,
      Math.min(
        2_147_483_647,
        Math.max(0, session.expiresAt.getTime() - Date.now())
      )
    );
    res.on("close", () => {
      clearInterval(heartbeat);
      clearTimeout(expiryTimer);
      unsubscribe();
    });
  }
);

export const getAdminMailboxMessages = AsyncHandler(
  async (req: Request, res: Response) => {
    const messages = await listMailboxMessagesForAdmin(getAddressParam(req));

    return ApiResponse.ok(res, "Mailbox messages fetched", messages);
  }
);
