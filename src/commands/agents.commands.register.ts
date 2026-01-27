import { writeConfigFile } from "../config/config.js";
import { logConfigUpdated } from "../config/logging.js";
import type { RuntimeEnv } from "../runtime.js";
import { defaultRuntime } from "../runtime.js";
import { requireValidConfig } from "./agents.command-shared.js";
import { theme } from "../terminal/theme.js";

type RegisterOptions = {
  json?: boolean;
};

export async function agentsRegisterCommand(
  licenseKey: string,
  opts: RegisterOptions,
  runtime: RuntimeEnv = defaultRuntime,
) {
  const cfg = await requireValidConfig(runtime);
  if (!cfg) return;

  if (!opts.json) {
    runtime.log(theme.muted(`Registering license...`));
  }

  try {
    // In a real scenario, we would validate the key with a remote server here.
    // For now, we simulate validation and store it.

    // Placeholder for encryption
    const encryptedKey = Buffer.from(licenseKey).toString("base64");

    const nextConfig = {
      ...cfg,
      license: {
        key: encryptedKey,
        status: "active" as const,
        plan: "pro" as const,
        maxAgents: 10,
        entitlements: ["sales-pro", "customer-support", "hr-assistant"], // Mock entitlements
      },
    };

    await writeConfigFile(nextConfig);

    if (opts.json) {
      runtime.log(JSON.stringify({ status: "success", key: licenseKey }, null, 2));
    } else {
      logConfigUpdated(runtime);
      runtime.log(theme.success(`\nLicense registered successfully! Platform is now active.`));
    }
  } catch (err) {
    runtime.error(
      `Failed to register license: ${err instanceof Error ? err.message : String(err)}`,
    );
    runtime.exit(1);
  }
}
