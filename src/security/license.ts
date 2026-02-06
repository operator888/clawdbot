import type { ClawdbotConfig } from "../config/config.js";
import { decrypt } from "./machine.js";

export type LicenseStatus = "active" | "expired" | "invalid" | "none";

export function getLicenseStatus(config: ClawdbotConfig): LicenseStatus {
  const license = config.license;
  if (!license || !license.key) {
    return "none";
  }

  try {
    // Decrypt the key using machine-specific hardware ID
    const decryptedKey = decrypt(license.key);

    // In a real scenario, we would validate the decrypted key against a server or signature
    // For now, we check for a special "EXPIRED" marker in the decrypted payload
    if (decryptedKey === "EXPIRED") {
      return "expired";
    }
  } catch (err) {
    // If decryption fails, the key was likely generated for a different machine
    return "invalid";
  }

  return license.status === "active" ? "active" : "invalid";
}

/**
 * Validates that the platform license allows running the specified agent.
 * Checks for status, entitlements, and seat counts.
 */
export function ensureLicenseActive(config: ClawdbotConfig, agentId?: string): void {
  const license = config.license;
  const status = getLicenseStatus(config);

  if (status !== "active") {
    let message = "A valid platform license is required to run agents.";
    if (status === "expired") message = "Your platform license has expired.";
    if (status === "none")
      message = "No platform license found. Please run 'clawdbot register <key>'.";
    throw new Error(`[Licensing] ${message}`);
  }

  // 1. Entitlement Check
  if (agentId && license?.entitlements) {
    const agentEntry = config.agents?.list?.find((a) => a.id === agentId);
    const remoteId = agentEntry?.remoteId;

    if (remoteId && !license.entitlements.includes(remoteId)) {
      throw new Error(
        `[Licensing] Your current plan does not include the "${remoteId}" agent preset. Please upgrade your subscription.`,
      );
    }
  }

  // 2. Seat Count / Plan Limits (Mock)
  const activeAgentsCount = config.agents?.list?.length ?? 0;
  const maxAgents = license?.maxAgents ?? 5; // Default mock limit

  if (activeAgentsCount > maxAgents) {
    throw new Error(
      `[Licensing] You have reached the maximum number of digital employees (${maxAgents}) for your "${license?.plan ?? "starter"}" plan.`,
    );
  }

  // 3. Subscription Check (Mock)
  // In a real app, we might check an 'activeUntil' timestamp
}

/**
 * Securely heartbeat agent status to a central server.
 * Tracks active "Digital Employees" for billing purposes.
 */
export async function reportAgentHeartbeat(config: ClawdbotConfig, agentId: string): Promise<void> {
  const license = config.license;
  if (!license?.key) return;

  // Mock heartbeat
  // In a real scenario, this would be an encrypted POST to https://api.clawd.bot/heartbeat
  console.log(
    `[Licensing] Heartbeat sent for agent "${agentId}" (License: ...${license.key.slice(-4)})`,
  );

  // Note: We don't update the config here to avoid race conditions/frequent writes,
  // but in a real app, the central server would track this.
}
