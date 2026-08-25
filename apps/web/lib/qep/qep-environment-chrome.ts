const ENV_STORAGE_KEY = "apzqep.selectedEnvironmentId";

export function isProductionEnvironmentCategory(category: string | undefined): boolean {
  return category === "production";
}

export function environmentOptionLabel(input: {
  readonly name: string;
  readonly category: string;
}): string {
  if (isProductionEnvironmentCategory(input.category)) {
    return `${input.name} · PRODUCTION`;
  }
  return input.name;
}

export function readStoredEnvironmentId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.sessionStorage.getItem(ENV_STORAGE_KEY)?.trim();
    return value ? value : null;
  } catch {
    return null;
  }
}

export function writeStoredEnvironmentId(id: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (id) window.sessionStorage.setItem(ENV_STORAGE_KEY, id);
    else window.sessionStorage.removeItem(ENV_STORAGE_KEY);
  } catch {
    /* ignore quota / private mode */
  }
}

export function resolveSelectedEnvironmentId(input: {
  readonly environmentIds: readonly string[];
  readonly currentId: string | null;
  readonly storedId: string | null;
}): string | null {
  if (input.currentId && input.environmentIds.includes(input.currentId)) {
    return input.currentId;
  }
  if (input.storedId && input.environmentIds.includes(input.storedId)) {
    return input.storedId;
  }
  return input.environmentIds[0] ?? null;
}
