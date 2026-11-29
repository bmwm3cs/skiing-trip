import { createHash, randomBytes, randomUUID } from "crypto";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function newToken(): string {
  return randomBytes(24).toString("hex");
}

export function newId(): string {
  return randomUUID();
}

export function newCode(): string {
  const bytes = randomBytes(6);
  let code = "";
  for (let index = 0; index < 6; index += 1) {
    code += alphabet[bytes[index] % alphabet.length];
  }
  return code;
}

export function tokenKey(code: string): string {
  return `snowboard-trip:${code.toUpperCase()}`;
}
