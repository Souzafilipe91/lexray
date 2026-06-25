/**
 * Heartbeat / scheduled jobs stub — Manus Forge service removed.
 * Implement with a real scheduler (e.g. pg-cron, BullMQ, Inngest) when needed.
 */
import { TRPCError } from "@trpc/server";

export type HeartbeatJob = {
  name: string;
  cron: string;
  path: string;
  method?: "POST" | "PUT";
  payload?: unknown;
  description?: string;
};

export type HeartbeatJobUpdate = Partial<Omit<HeartbeatJob, "name">> & {
  enable?: boolean;
};

export type HeartbeatJobInfo = {
  taskUid: string;
  name: string;
  userId: string;
  description: string;
  cronExpression: string;
  callbackPath: string;
  callbackMethod: string;
  callbackPayload: string;
  isEnable: boolean;
  createdAt?: string | null;
  lastExecutedAt?: string | null;
  nextExecutionAt?: string | null;
};

const notImplemented = () =>
  new TRPCError({
    code: "INTERNAL_SERVER_ERROR",
    message:
      "Heartbeat service is not implemented: the Manus Forge dependency was removed.",
  });

export async function registerHeartbeatJob(
  _job: HeartbeatJob,
  _userSession: string
): Promise<HeartbeatJobInfo> {
  throw notImplemented();
}

export async function updateHeartbeatJob(
  _name: string,
  _update: HeartbeatJobUpdate,
  _userSession: string
): Promise<HeartbeatJobInfo> {
  throw notImplemented();
}

export async function deleteHeartbeatJob(
  _name: string,
  _userSession: string
): Promise<void> {
  throw notImplemented();
}

export async function listHeartbeatJobs(
  _userSession: string
): Promise<HeartbeatJobInfo[]> {
  throw notImplemented();
}

export async function getHeartbeatJob(
  _name: string,
  _userSession: string
): Promise<HeartbeatJobInfo> {
  throw notImplemented();
}
