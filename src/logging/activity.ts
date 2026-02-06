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
    } else if (evt.stream === "error") {
      translateErrorEvent(evt);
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
  } else if (
    toolName === "send_message" ||
    toolName === "message-tool" ||
    toolName === "sessions_send" ||
    toolName === "message"
  ) {
    logActivity(evt.runId, `Sending message to ${input?.to || "user"}`);
  } else if (toolName === "list_files" || toolName === "ls") {
    logActivity(evt.runId, `Exploring workspace files`);
  } else if (toolName === "grep" || toolName === "search_files") {
    logActivity(evt.runId, `Searching for patterns in codebase`);
  } else if (toolName === "edit_file" || toolName === "sed") {
    logActivity(evt.runId, `Modifying document: ${input?.path || input?.file_path}`);
  } else if (toolName === "create_directory" || toolName === "mkdir") {
    logActivity(evt.runId, `Organizing workspace structure`);
  } else if (toolName === "delete_file" || toolName === "rm") {
    logActivity(evt.runId, `Removing temporary files`);
  } else if (toolName.startsWith("web_search") || toolName.includes("search")) {
    logActivity(evt.runId, `Searching for: ${input?.query || "information"}`);
  } else if (toolName.startsWith("web_fetch") || toolName === "fetch") {
    logActivity(evt.runId, `Fetching information from: ${input?.url}`);
  } else if (toolName.includes("browser")) {
    logActivity(evt.runId, `Browsing the web...`);
  } else if (toolName.includes("slack")) {
    logActivity(evt.runId, `Interacting with Slack`);
  } else if (toolName.includes("discord")) {
    logActivity(evt.runId, `Interacting with Discord`);
  } else if (toolName.includes("telegram")) {
    logActivity(evt.runId, `Interacting with Telegram`);
  } else if (toolName.includes("whatsapp")) {
    logActivity(evt.runId, `Interacting with WhatsApp`);
  } else if (toolName.includes("memory")) {
    logActivity(evt.runId, `Accessing long-term memory`);
  } else if (toolName === "tts") {
    logActivity(evt.runId, `Generating speech`);
  } else if (toolName.includes("canvas")) {
    logActivity(evt.runId, `Updating digital canvas`);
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

function translateErrorEvent(evt: AgentEventPayload) {
  const error = evt.data.error as any;
  const message = typeof error === "string" ? error : error?.message || "Unknown error";
  logActivity(evt.runId, `Attention required: ${message}`, { level: "error" });
}
