/**
 * Notification stub — Manus Forge service removed.
 * Implement with a real notification service when needed.
 */
import { TRPCError } from "@trpc/server";

export type NotificationPayload = {
  title: string;
  content: string;
};

export async function sendNotification(
  _payload: NotificationPayload
): Promise<void> {
  throw new TRPCError({
    code: "INTERNAL_SERVER_ERROR",
    message:
      "sendNotification is not implemented: the Manus Forge dependency was removed.",
  });
}

export async function notifyOwner(
  _payload: NotificationPayload
): Promise<boolean> {
  return false;
}
