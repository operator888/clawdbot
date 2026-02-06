import { execSync } from "node:child_process";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { platform } from "node:os";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

let cachedMachineId: string | null = null;

/**
 * Gets a unique hardware identifier for the current machine.
 * Supports macOS, Linux, and Windows.
 */
export function getMachineId(): string {
  if (cachedMachineId) return cachedMachineId;

  try {
    const p = platform();
    let id = "";

    if (p === "darwin") {
      id =
        execSync("ioreg -rd1 -c IOPlatformExpertDevice | grep IOPlatformUUID")
          .toString()
          .split('"')
          .find((s) => s.length === 36) || "";
    } else if (p === "linux") {
      try {
        id = execSync("cat /etc/machine-id").toString().trim();
      } catch {
        id = execSync("cat /var/lib/dbus/machine-id").toString().trim();
      }
    } else if (p === "win32") {
      id = execSync("wmic csproduct get uuid").toString().split("\n")[1].trim();
    }

    if (!id) {
      // Fallback to hostname if hardware ID fails
      id = execSync("hostname").toString().trim();
    }

    cachedMachineId = createHash("sha256").update(id).digest("hex");
    return cachedMachineId;
  } catch (err) {
    // Last resort fallback
    cachedMachineId = createHash("sha256").update("clawdbot-fallback-id").digest("hex");
    return cachedMachineId;
  }
}

/**
 * Derives a consistent encryption key from the machine ID.
 */
function getEncryptionKey(): Buffer {
  return createHash("sha256").update(getMachineId()).digest();
}

/**
 * Encrypts data using machine-specific key.
 */
export function encrypt(text: string): string {
  const iv = randomBytes(IV_LENGTH);
  const key = getEncryptionKey();
  const cipher = createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

/**
 * Decrypts data using machine-specific key.
 */
export function decrypt(data: string): string {
  const buffer = Buffer.from(data, "base64");

  const iv = buffer.subarray(0, IV_LENGTH);
  const tag = buffer.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const encrypted = buffer.subarray(IV_LENGTH + TAG_LENGTH);

  const key = getEncryptionKey();
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  return decipher.update(encrypted) + decipher.final("utf8");
}
