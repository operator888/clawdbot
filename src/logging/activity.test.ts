import { describe, it, expect, vi, beforeEach } from "vitest";
import { initializeActivityTranslator, logActivity } from "./activity.js";
import { emitAgentEvent, onAgentEvent } from "../infra/agent-events.js";

describe("activity logger", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should translate tool events into business actions", () => {
    const activityLogs: any[] = [];
    onAgentEvent((evt) => {
      if (evt.stream === "activity") {
        activityLogs.push(evt.data.message);
      }
    });

    initializeActivityTranslator();

    emitAgentEvent({
      runId: "test-run",
      stream: "tool",
      data: {
        tool: "read_file",
        input: { path: "test.txt" },
      },
    });

    expect(activityLogs).toContain("Reviewing document: test.txt");

    emitAgentEvent({
      runId: "test-run",
      stream: "tool",
      data: {
        tool: "web_search",
        input: { query: "weather" },
      },
    });

    expect(activityLogs).toContain("Searching for: weather");
  });

  it("should translate lifecycle events", () => {
    const activityLogs: any[] = [];
    onAgentEvent((evt) => {
      if (evt.stream === "activity") {
        activityLogs.push(evt.data.message);
      }
    });

    initializeActivityTranslator();

    emitAgentEvent({
      runId: "test-run",
      stream: "lifecycle",
      data: { type: "run_start" },
    });

    expect(activityLogs).toContain("Digital employee started working on request.");

    emitAgentEvent({
      runId: "test-run",
      stream: "lifecycle",
      data: { type: "run_end" },
    });

    expect(activityLogs).toContain("Digital employee completed the task.");
  });

  it("should translate error events", () => {
    const activityLogs: any[] = [];
    onAgentEvent((evt) => {
      if (evt.stream === "activity") {
        activityLogs.push(evt.data.message);
      }
    });

    initializeActivityTranslator();

    emitAgentEvent({
      runId: "test-run",
      stream: "error",
      data: { error: { message: "API limit exceeded" } },
    });

    expect(activityLogs).toContain("Attention required: API limit exceeded");
  });
});
