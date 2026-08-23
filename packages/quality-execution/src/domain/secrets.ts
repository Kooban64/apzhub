const SECRET_PATTERN =
  /(password|passwd|secret|token|private[_-]?key|api[_-]?key)\s*[:=]|-----BEGIN /i;

const FORBIDDEN_KEYS = [
  "password",
  "privatekey",
  "private_key",
  "sshkey",
  "ssh_key",
  "token",
  "secret",
  "pat",
  "passphrase",
  "credential",
  "credentials",
] as const;

export function assertNoRawSecretText(value: string | undefined, label: string): void {
  if (value && SECRET_PATTERN.test(value)) {
    throw new Error(`${label}.secrets_forbidden`);
  }
}

export function assertNoRawSecretsInRecord(
  record: Readonly<Record<string, unknown>> | undefined,
  label = "quality_execution",
): void {
  if (!record) return;
  for (const [key, value] of Object.entries(record)) {
    const normalised = key.toLowerCase().replaceAll("-", "_");
    if ((FORBIDDEN_KEYS as readonly string[]).includes(normalised)) {
      throw new Error(`${label}.raw_secret_forbidden`);
    }
    if (typeof value === "string") {
      assertNoRawSecretText(value, `${label}.${key}`);
    } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      assertNoRawSecretsInRecord(value as Record<string, unknown>, `${label}.${key}`);
    }
  }
}
