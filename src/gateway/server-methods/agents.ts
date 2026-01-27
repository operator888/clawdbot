import { loadConfig } from "../../config/config.js";
import {
  ErrorCodes,
  errorShape,
  formatValidationErrors,
  validateAgentControlParams,
  validateAgentsListParams,
} from "../protocol/index.js";
import { listAgentsForGateway } from "../session-utils.js";
import type { GatewayRequestHandlers } from "./types.js";
import { writeConfigFile } from "../../config/config.js";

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
};
