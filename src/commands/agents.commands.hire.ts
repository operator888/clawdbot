import fs from "node:fs/promises";
import path from "node:path";
import { fetch } from "undici";
import JSZip from "jszip";

import {
  resolveAgentDir,
  resolveAgentWorkspaceDir,
} from "../agents/agent-scope.js";
import { writeConfigFile } from "../config/config.js";
import { logConfigUpdated } from "../config/logging.js";
import { normalizeAgentId } from "../routing/session-key.js";
import type { RuntimeEnv } from "../runtime.js";
import { defaultRuntime } from "../runtime.js";
import { requireValidConfig } from "./agents.command-shared.js";
import { applyAgentConfig, listAgentEntries } from "./agents.config.js";
import { theme } from "../terminal/theme.js";

type HireOptions = {
  json?: boolean;
};

export async function agentsHireCommand(
  remoteId: string,
  opts: HireOptions,
  runtime: RuntimeEnv = defaultRuntime,
) {
  const cfg = await requireValidConfig(runtime);
  if (!cfg) return;

  const agentId = normalizeAgentId(remoteId);
  const existingAgents = listAgentEntries(cfg);
  if (existingAgents.some((a) => a.id === agentId)) {
    runtime.error(`Agent "${agentId}" is already hired.`);
    runtime.exit(1);
    return;
  }

  if (!opts.json) {
    runtime.log(theme.muted(`Hiring digital employee: ${agentId}...`));
  }

  try {
    // 1. Fetch metadata
    const metadataUrl = `https://marketplace.clawd.bot/agents/${remoteId}/metadata.json`;
    const metaRes = await fetch(metadataUrl);
    if (!metaRes.ok) {
      throw new Error(`Failed to fetch agent metadata: ${metaRes.statusText}`);
    }
    const metadata = (await metaRes.json()) as { name: string; downloadUrl: string };

    // 2. Download ZIP
    const zipRes = await fetch(metadata.downloadUrl);
    if (!zipRes.ok) {
      throw new Error(`Failed to download agent package: ${zipRes.statusText}`);
    }
    const zipBuffer = await zipRes.arrayBuffer();

    // 3. Extract to workspace
    const workspaceDir = resolveAgentWorkspaceDir(cfg, agentId);
    await fs.mkdir(workspaceDir, { recursive: true });

    const zip = await JSZip.loadAsync(zipBuffer);
    for (const [filename, file] of Object.entries(zip.files)) {
      if (file.dir) {
        await fs.mkdir(path.join(workspaceDir, filename), { recursive: true });
      } else {
        const content = await file.async("nodebuffer");
        const filePath = path.join(workspaceDir, filename);
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        await fs.writeFile(filePath, content);
      }
    }

    // 4. Update Config
    const agentDir = resolveAgentDir(cfg, agentId);
    const nextConfig = applyAgentConfig(cfg, {
      agentId,
      name: metadata.name,
      workspace: workspaceDir,
      agentDir,
      remoteId,
    });

    await writeConfigFile(nextConfig);

    if (opts.json) {
      runtime.log(JSON.stringify({ agentId, status: "success", workspace: workspaceDir }, null, 2));
    } else {
      logConfigUpdated(runtime);
      runtime.log(theme.success(`\nDigital employee "${metadata.name}" hired successfully!`));
      runtime.log(`Workspace: ${workspaceDir}`);
    }
  } catch (err) {
    runtime.error(`Failed to hire agent: ${err instanceof Error ? err.message : String(err)}`);
    runtime.exit(1);
  }
}
