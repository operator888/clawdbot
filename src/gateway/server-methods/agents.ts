import { loadConfig } from "../../config/config.js";
import {
  ErrorCodes,
  errorShape,
  formatValidationErrors,
  validateAgentControlParams,
  validateAgentsListParams,
  validateMarketplaceListParams,
  validateAgentHireParams,
} from "../protocol/index.js";
import { listAgentsForGateway } from "../session-utils.js";
import type { GatewayRequestHandlers } from "./types.js";
import { writeConfigFile } from "../../config/config.js";
import { MARKETPLACE_AGENTS } from "../marketplace-data.js";

export const agentsHandlers: GatewayRequestHandlers = {
  "agents.list": ({ params, respond }) => {
    if (!validateAgentsListParams(params)) {
      respond(
        false,
        undefined,
        errorShape(
          ErrorCodes.INVALID_REQUEST,
          `invalid agents.list params: ${formatValidationErrors(validateAgentsListParams.errors)}`,
        ),
      );
      return;
    }

    const cfg = loadConfig();
    const result = listAgentsForGateway(cfg);
    respond(true, result, undefined);
  },

  "agents.start": async ({ params, respond }) => {
    if (!validateAgentControlParams(params)) {
      respond(
        false,
        undefined,
        errorShape(
          ErrorCodes.INVALID_REQUEST,
          `invalid agents.start params: ${formatValidationErrors(validateAgentControlParams.errors)}`,
        ),
      );
      return;
    }

    const cfg = loadConfig();
    const agents = [...(cfg.agents?.instances || []), ...(cfg.agents?.list || [])];
    const agent = agents.find((a) => a.id === params.agentId);
    if (!agent) {
      respond(
        false,
        undefined,
        errorShape(ErrorCodes.NOT_FOUND, `agent not found: ${String(params.agentId)}`),
      );
      return;
    }

    agent.enabled = true;
    await writeConfigFile(cfg);
    respond(true, { status: "started" }, undefined);
  },

  "agents.stop": async ({ params, respond }) => {
    if (!validateAgentControlParams(params)) {
      respond(
        false,
        undefined,
        errorShape(
          ErrorCodes.INVALID_REQUEST,
          `invalid agents.stop params: ${formatValidationErrors(validateAgentControlParams.errors)}`,
        ),
      );
      return;
    }

    const cfg = loadConfig();
    const agents = [...(cfg.agents?.instances || []), ...(cfg.agents?.list || [])];
    const agent = agents.find((a) => a.id === params.agentId);
    if (!agent) {
      respond(
        false,
        undefined,
        errorShape(ErrorCodes.NOT_FOUND, `agent not found: ${String(params.agentId)}`),
      );
      return;
    }

    agent.enabled = false;
    await writeConfigFile(cfg);
    respond(true, { status: "stopped" }, undefined);
  },

  "agents.restart": async ({ params, respond }) => {
    if (!validateAgentControlParams(params)) {
      respond(
        false,
        undefined,
        errorShape(
          ErrorCodes.INVALID_REQUEST,
          `invalid agents.restart params: ${formatValidationErrors(validateAgentControlParams.errors)}`,
        ),
      );
      return;
    }

    const cfg = loadConfig();
    const agents = [...(cfg.agents?.instances || []), ...(cfg.agents?.list || [])];
    const agent = agents.find((a) => a.id === params.agentId);
    if (!agent) {
      respond(
        false,
        undefined,
        errorShape(ErrorCodes.NOT_FOUND, `agent not found: ${String(params.agentId)}`),
      );
      return;
    }

    // Toggle to trigger reload
    agent.enabled = false;
    await writeConfigFile(cfg);
    agent.enabled = true;
    await writeConfigFile(cfg);

    respond(true, { status: "restarted" }, undefined);
  },

  "agents.marketplace.list": ({ params, respond }) => {
    if (!validateMarketplaceListParams(params)) {
      respond(
        false,
        undefined,
        errorShape(
          ErrorCodes.INVALID_REQUEST,
          `invalid marketplace.list params: ${formatValidationErrors(validateMarketplaceListParams.errors)}`,
        ),
      );
      return;
    }

    const cfg = loadConfig();
    const entitlements = cfg.license?.entitlements || [];

    const agents = MARKETPLACE_AGENTS.map((agent) => ({
      ...agent,
      entitled: entitlements.includes(agent.id),
    }));

    let filtered = agents;
    if (params.category) {
      filtered = filtered.filter(
        (a) => a.category.toLowerCase() === params.category?.toLowerCase(),
      );
    }
    if (params.featured) {
      filtered = filtered.filter((a) => a.featured);
    }

    respond(true, { agents: filtered }, undefined);
  },

  "agents.hire": async ({ params, respond }) => {
    if (!validateAgentHireParams(params)) {
      respond(
        false,
        undefined,
        errorShape(
          ErrorCodes.INVALID_REQUEST,
          `invalid agents.hire params: ${formatValidationErrors(validateAgentHireParams.errors)}`,
        ),
      );
      return;
    }

    const cfg = loadConfig();
    const agentsList = cfg.agents?.list || [];
    const entitlements = cfg.license?.entitlements || [];

    // Enforce entitlements
    if (!entitlements.includes(params.agentId)) {
      respond(
        false,
        undefined,
        errorShape(
          ErrorCodes.FORBIDDEN,
          `Your current plan does not include the "${params.agentId}" agent. Please upgrade your subscription.`,
        ),
      );
      return;
    }

    // Check if already hired
    if (agentsList.find((a) => a.remoteId === params.agentId)) {
      respond(true, { status: "already_hired" }, undefined);
      return;
    }

    const preset = MARKETPLACE_AGENTS.find((p) => p.id === params.agentId);
    if (!preset) {
      respond(
        false,
        undefined,
        errorShape(ErrorCodes.NOT_FOUND, `Marketplace agent not found: ${params.agentId}`),
      );
      return;
    }

    // Add to local config
    const newAgent = {
      id: `${preset.id}-${Math.random().toString(36).substring(7)}`,
      remoteId: preset.id,
      name: preset.name,
      description: preset.description,
      enabled: false,
      autoRecovery: true,
      identity: {
        name: preset.name,
        emoji: preset.emoji,
      },
      metadata: {
        category: preset.category,
        skills: preset.skills,
        author: preset.author,
      },
    };

    if (!cfg.agents) cfg.agents = {};
    if (!cfg.agents.list) cfg.agents.list = [];
    cfg.agents.list.push(newAgent);

    await writeConfigFile(cfg);

    respond(true, { status: "success", agentId: newAgent.id }, undefined);
  },
};
