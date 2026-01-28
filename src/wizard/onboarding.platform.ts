import { agentsRegisterCommand } from "../commands/agents.commands.register.js";
import { agentsHireCommand } from "../commands/agents.commands.hire.js";
import type { RuntimeEnv } from "../runtime.js";
import type { WizardPrompter } from "./prompts.js";
import { readConfigFileSnapshot } from "../config/config.js";

/**
 * Prompts the user for a license key and registers it.
 */
export async function promptLicenseRegistration(params: {
  prompter: WizardPrompter;
  runtime: RuntimeEnv;
}) {
  const { prompter, runtime } = params;

  const licenseKey = await prompter.text({
    message: "Enter your Platform License Key",
    placeholder: "XXXX-XXXX-XXXX-XXXX",
    validate: (value) => {
      if (!value || value.length < 8) return "License key is too short";
      return;
    },
  });

  if (typeof licenseKey === "string") {
    await agentsRegisterCommand(licenseKey, {}, runtime);
  }
}

/**
 * Prompts the user to hire digital employees based on their entitlements.
 */
export async function promptAgentHiring(params: { prompter: WizardPrompter; runtime: RuntimeEnv }) {
  const { prompter, runtime } = params;

  const snapshot = await readConfigFileSnapshot();
  if (!snapshot.valid || !snapshot.config.license) {
    return;
  }

  const entitlements = snapshot.config.license.entitlements || [];
  if (entitlements.length === 0) {
    return;
  }

  const choices = entitlements.map((id) => ({
    value: id,
    label: id,
    hint: `Hire the ${id} agent`,
  }));

  const selectedAgents = await prompter.multiselect({
    message: "Select Digital Employees to hire (install)",
    options: choices,
    initialValues: entitlements,
  });

  if (Array.isArray(selectedAgents)) {
    for (const agentId of selectedAgents) {
      await agentsHireCommand(agentId, {}, runtime);
    }
  }
}
