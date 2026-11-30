const FIRST_CHORE_EVIDENCE_KEY = 'nesmi_first_chore_evidence_v1';
const FIRST_CHORE_EVIDENCE_VERSION = 1 as const;

export interface FirstChoreEvidenceSummary {
  version: typeof FIRST_CHORE_EVIDENCE_VERSION;
  firstChoreCreated: boolean;
}

const EMPTY_SUMMARY: FirstChoreEvidenceSummary = {
  version: FIRST_CHORE_EVIDENCE_VERSION,
  firstChoreCreated: false,
};

function normalizeSummary(value: unknown): FirstChoreEvidenceSummary {
  if (!value || typeof value !== 'object') return { ...EMPTY_SUMMARY };
  const candidate = value as Partial<FirstChoreEvidenceSummary>;
  return {
    version: FIRST_CHORE_EVIDENCE_VERSION,
    firstChoreCreated:
      candidate.version === FIRST_CHORE_EVIDENCE_VERSION &&
      candidate.firstChoreCreated === true,
  };
}

export function readFirstChoreEvidence(
  storage: Storage = localStorage,
): FirstChoreEvidenceSummary {
  try {
    const raw = storage.getItem(FIRST_CHORE_EVIDENCE_KEY);
    return raw ? normalizeSummary(JSON.parse(raw)) : { ...EMPTY_SUMMARY };
  } catch {
    return { ...EMPTY_SUMMARY };
  }
}

export function markFirstChoreCreated(storage: Storage = localStorage): void {
  try {
    const current = readFirstChoreEvidence(storage);
    if (current.firstChoreCreated) return;
    storage.setItem(
      FIRST_CHORE_EVIDENCE_KEY,
      JSON.stringify({
        version: FIRST_CHORE_EVIDENCE_VERSION,
        firstChoreCreated: true,
      }),
    );
  } catch {
    // A durable chore remains successful if private local evidence cannot be stored.
  }
}

export function exportFirstChoreEvidence(
  storage: Storage = localStorage,
): FirstChoreEvidenceSummary {
  const current = readFirstChoreEvidence(storage);
  return {
    version: current.version,
    firstChoreCreated: current.firstChoreCreated,
  };
}
