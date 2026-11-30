const SUPPORT_EVIDENCE_KEY = 'nesmi_support_evidence_v1';
const SUPPORT_EVIDENCE_VERSION = 1 as const;
export const MAX_SUPPORT_INTENT_COUNT = 1_000_000;

export interface SupportEvidenceSummary {
  version: typeof SUPPORT_EVIDENCE_VERSION;
  supportIntentCount: number;
}

const EMPTY_SUMMARY: SupportEvidenceSummary = {
  version: SUPPORT_EVIDENCE_VERSION,
  supportIntentCount: 0,
};

function normalizeSummary(value: unknown): SupportEvidenceSummary {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...EMPTY_SUMMARY };
  const candidate = value as Record<string, unknown>;
  const keys = Object.keys(candidate);
  if (
    keys.length !== 2 ||
    !keys.includes('version') ||
    !keys.includes('supportIntentCount') ||
    candidate.version !== SUPPORT_EVIDENCE_VERSION ||
    !Number.isSafeInteger(candidate.supportIntentCount) ||
    (candidate.supportIntentCount as number) < 0 ||
    (candidate.supportIntentCount as number) > MAX_SUPPORT_INTENT_COUNT
  ) {
    return { ...EMPTY_SUMMARY };
  }
  return {
    version: SUPPORT_EVIDENCE_VERSION,
    supportIntentCount: candidate.supportIntentCount as number,
  };
}

export function readSupportEvidence(storage: Storage = localStorage): SupportEvidenceSummary {
  try {
    const raw = storage.getItem(SUPPORT_EVIDENCE_KEY);
    return raw ? normalizeSummary(JSON.parse(raw)) : { ...EMPTY_SUMMARY };
  } catch {
    return { ...EMPTY_SUMMARY };
  }
}

export function recordSupportIntent(storage: Storage = localStorage): void {
  try {
    const current = readSupportEvidence(storage);
    const supportIntentCount = Math.min(
      MAX_SUPPORT_INTENT_COUNT,
      current.supportIntentCount + 1,
    );
    storage.setItem(
      SUPPORT_EVIDENCE_KEY,
      JSON.stringify({ version: SUPPORT_EVIDENCE_VERSION, supportIntentCount }),
    );
  } catch {
    // Opening the user's mail client must not depend on private local evidence.
  }
}

export function exportSupportEvidence(storage: Storage = localStorage): SupportEvidenceSummary {
  const current = readSupportEvidence(storage);
  return {
    version: current.version,
    supportIntentCount: current.supportIntentCount,
  };
}
