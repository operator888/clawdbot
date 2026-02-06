import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { ensureAgentWorkspace } from "./workspace.js";
import { makeTempWorkspace } from "../test-helpers/workspace.js";

describe("ensureAgentWorkspace with sales preset", () => {
  it("initializes a sales workspace with all required files", async () => {
    const tempDir = await makeTempWorkspace("clawdbot-sales-test-");

    const result = await ensureAgentWorkspace({
      dir: tempDir,
      ensureBootstrapFiles: true,
      preset: "sales",
    });

    expect(result.dir).toBe(tempDir);
    expect(result.goalsPath).toBe(path.join(tempDir, "GOALS.md"));
    expect(result.workflowPath).toBe(path.join(tempDir, "WORKFLOW.md"));
    expect(result.requirementsPath).toBe(path.join(tempDir, "REQUIREMENTS.md"));
    expect(result.leadsPath).toBe(path.join(tempDir, "LEADS.csv"));

    // Verify files actually exist and have content
    const goalsContent = await fs.readFile(result.goalsPath!, "utf-8");
    const workflowContent = await fs.readFile(result.workflowPath!, "utf-8");
    const requirementsContent = await fs.readFile(result.requirementsPath!, "utf-8");
    const leadsContent = await fs.readFile(result.leadsPath!, "utf-8");
    const soulContent = await fs.readFile(result.soulPath!, "utf-8");

    expect(goalsContent).toContain("Goals");
    expect(workflowContent).toContain("Workflow");
    expect(requirementsContent).toContain("Requirements");
    expect(leadsContent).toContain("Email");
    expect(leadsContent).toContain("Status");
    expect(soulContent).toContain("Sales Specialist");
  });

  it("falls back to default templates for core files if not in sales preset", async () => {
    const tempDir = await makeTempWorkspace("clawdbot-sales-fallback-test-");

    const result = await ensureAgentWorkspace({
      dir: tempDir,
      ensureBootstrapFiles: true,
      preset: "sales",
    });

    // Core files should still be present
    expect(result.soulPath).toBe(path.join(tempDir, "SOUL.md"));
    const soulContent = await fs.readFile(result.soulPath!, "utf-8");
    expect(soulContent).toContain("Sales Specialist");
  });
});
