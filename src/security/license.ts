import type { ClawdbotConfig } from "../config/config.js";

export type LicenseStatus = "active" | "expired" | "invalid" | "none";

export function getLicenseStatus(config: ClawdbotConfig): LicenseStatus {
  const license = (config as any).license;
  if (!license || !license.key) {
    return "none";
  }

  // In a real scenario, we would decrypt the key and validate it
  // For now, we just check if it's there and not "EXPIRED" (mock)
  if (license.key === Buffer.from("EXPIRED").toString("base64")) {
    return "expired";
  }

  return license.status === "active" ? "active" : "invalid";
}

export function ensureLicenseActive(config: ClawdbotConfig): void {
  const status = getLicenseStatus(config);
  if (status !== "active") {
    let message = "A valid platform license is required to run agents.";
    if (status === "expired") message = "Your platform license has expired.";
    if (status === "none") message = "No platform license found. Please run 'clawdbot register <key>'.";
    
    throw new Error(`[Licensing] ${message}`);
  }
}
