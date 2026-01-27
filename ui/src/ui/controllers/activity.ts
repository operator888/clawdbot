import type { ActivityLogEntry } from "../types";

export type ActivityState = {
  activityLogs: ActivityLogEntry[];
};

const MAX_ACTIVITY_LOGS = 100;

export function handleActivityEvent(state: ActivityState, payload: any) {
  if (!payload || payload.stream !== "activity") return;

  const data = payload.data ?? {};
  const entry: ActivityLogEntry = {
    runId: payload.runId,
    message: String(data.message ?? "Action performed"),
    ts: payload.ts || Date.now(),
    data,
  };

  state.activityLogs = [entry, ...state.activityLogs].slice(0, MAX_ACTIVITY_LOGS);
}
