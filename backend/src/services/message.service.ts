import prisma from "../configs/prisma";
import { requireInboxSession } from "./inbox-session.service";
import { sessionMessageWindow } from "../utils/mailbox-session";
import { ApiError } from "../utils/api-error";

const messageDetailSelect = {
  id: true,
  fromAddress: true,
  fromName: true,
  subject: true,
  textBody: true,
  htmlBody: true,
  isRead: true,
  receivedAt: true,
  mailbox: {
    select: {
      id: true,
      address: true,
      domain: {
        select: {
          id: true,
          name: true
        }
      }
    }
  }
} as const;

export async function getMessageById(
  id: number,
  mailboxAddress: string,
  token: string | undefined
) {
  const session = await requireInboxSession(mailboxAddress, token);
  const message = await prisma.message.findFirst({
    where: {
      id,
      mailboxId: session.mailboxId,
      receivedAt: sessionMessageWindow(session),
      mailbox: {
        sessions: { some: { id: session.id, expiresAt: { gt: new Date() } } }
      }
    },
    select: messageDetailSelect
  });

  if (!message) {
    throw ApiError.notFound("Message not found");
  }

  return message;
}

export async function updateMessageReadStateForAdmin(
  id: number,
  isRead = true
) {
  const existing = await prisma.message.findUnique({
    where: { id },
    select: { id: true }
  });
  if (!existing) throw ApiError.notFound("Message not found");
  return prisma.message.update({
    where: { id },
    data: { isRead },
    select: messageDetailSelect
  });
}

export async function deleteMessageForAdmin(id: number) {
  const existing = await prisma.message.findUnique({
    where: { id },
    select: { id: true }
  });
  if (!existing) throw ApiError.notFound("Message not found");
  await prisma.message.delete({
    where: { id }
  });
}
