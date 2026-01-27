import { emitAgentEvent, onAgentEvent, type AgentEventPayload } from "../infra/agent-events.js";

export function logActivity(runId: string, message: string, data: Record<string, unknown> = {}) {
  emitAgentEvent({
    runId,
    stream: "activity",
    data: {
      message,
      ...data,
    },
  });
}

/**
 * Translates technical agent events into human-readable business actions.
 */
export function initializeActivityTranslator() {
  onAgentEvent((evt) => {
    if (evt.stream === "tool") {
      translateToolEvent(evt);
    } else if (evt.stream === "lifecycle") {
      translateLifecycleEvent(evt);
    }
  });
}

function translateToolEvent(evt: AgentEventPayload) {
  const toolName = evt.data.tool as string;
  const input = evt.data.input as any;

  if (toolName === "bash" || toolName === "execute_command") {
    // We don't want to log every bash command, just "significant" ones if we can identify them.
    // For now, let's just log that a task is being performed.
    // logActivity(evt.runId, `Performing technical task: ${input?.command?.split(' ')[0]}`);
  } else if (toolName === "read_file") {
    logActivity(evt.runId, `Reviewing document: ${input?.path}`);
  } else if (toolName === "write_file") {
    logActivity(evt.runId, `Updating file: ${input?.path}`);
  } else if (toolName === "send_message") {
    logActivity(evt.runId, `Sending message to ${input?.to}`);
  }
}

function translateLifecycleEvent(evt: AgentEventPayload) {
  const type = evt.data.type as string;
  if (type === "run_start") {
    logActivity(evt.runId, "Digital employee started working on request.");
  } else if (type === "run_end") {
    logActivity(evt.runId, "Digital employee completed the task.");
  }
}
