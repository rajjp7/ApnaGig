/**
 * Phase 1 — Privacy settings data layer (client persistence + predicate filtering).
 */

export const PRIVACY_SETTINGS_STORAGE_KEY = "gignature_privacy_settings" as const;

export interface PrivacySettings {
  income_visible: boolean;
  work_history_visible: boolean;
  ratings_visible: boolean;
  court_records_visible: boolean;
  cibil_visible: boolean;
  driving_licence_visible: boolean;
  open_to_work: boolean;
}

export const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  income_visible: true,
  work_history_visible: true,
  ratings_visible: true,
  court_records_visible: true,
  cibil_visible: true,
  driving_licence_visible: true,
  open_to_work: true,
};

/** Single source of truth: predicate credential_type → settings key */
export const CREDENTIAL_PRIVACY_MAP: Record<string, keyof PrivacySettings> = {
  income: "income_visible",
  platform_rating: "ratings_visible",
  court_records: "court_records_visible",
  credit_score: "cibil_visible",
  cibil: "cibil_visible",
  driving_licence: "driving_licence_visible",
  work_history: "work_history_visible",
  eshram_vintage: "work_history_visible",
};

/** Phase 1: only income visibility gates predicates; others always pass through. */
const SETTINGS_KEYS_THAT_RESTRICT_PREDICATES: ReadonlySet<keyof PrivacySettings> = new Set([
  "income_visible",
]);

export interface Predicate {
  credential_type: string;
  operator?: string;
  value?: unknown;
}

type Listener = () => void;
const listeners = new Set<Listener>();

let memory: PrivacySettings = { ...DEFAULT_PRIVACY_SETTINGS };
let hydratedFromStorage = false;

function parseStored(raw: string | null): PrivacySettings {
  if (!raw) return { ...DEFAULT_PRIVACY_SETTINGS };
  try {
    const parsed = JSON.parse(raw) as Partial<PrivacySettings>;
    return { ...DEFAULT_PRIVACY_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_PRIVACY_SETTINGS };
  }
}

function readFromLocalStorage(): PrivacySettings {
  if (typeof window === "undefined") return { ...DEFAULT_PRIVACY_SETTINGS };
  return parseStored(window.localStorage.getItem(PRIVACY_SETTINGS_STORAGE_KEY));
}

function persist(settings: PrivacySettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PRIVACY_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* ignore quota / private mode */
  }
}

function ensureHydrated(): void {
  if (typeof window === "undefined") return;
  if (!hydratedFromStorage) {
    memory = readFromLocalStorage();
    hydratedFromStorage = true;
  }
}

function emit(): void {
  for (const l of listeners) l();
}

/**
 * Returns a shallow copy of the current privacy settings.
 */
export function getPrivacySettings(): PrivacySettings {
  ensureHydrated();
  return { ...memory };
}

export function updateSetting<K extends keyof PrivacySettings>(
  key: K,
  value: PrivacySettings[K]
): void {
  ensureHydrated();
  memory = { ...memory, [key]: value };
  persist(memory);
  emit();
}

/** Subscribe to settings changes (e.g. useSyncExternalStore in Phase 2). */
export function subscribePrivacySettings(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function isPredicateRestrictedByPrivacy(
  predicate: Predicate,
  settings: PrivacySettings
): boolean {
  const settingsKey = CREDENTIAL_PRIVACY_MAP[predicate.credential_type];
  if (!settingsKey) return false;
  if (!SETTINGS_KEYS_THAT_RESTRICT_PREDICATES.has(settingsKey)) return false;
  return !settings[settingsKey];
}

export function filterPredicates(predicates: Predicate[]): {
  allowed: Predicate[];
  restricted: Predicate[];
} {
  const settings = getPrivacySettings();
  const allowed: Predicate[] = [];
  const restricted: Predicate[] = [];

  for (const p of predicates) {
    if (isPredicateRestrictedByPrivacy(p, settings)) restricted.push(p);
    else allowed.push(p);
  }

  return { allowed, restricted };
}

/** Test-only: reset memory, listeners, and hydration flag. */
export function __resetPrivacySettingsStoreForTests(): void {
  memory = { ...DEFAULT_PRIVACY_SETTINGS };
  hydratedFromStorage = false;
  listeners.clear();
}
