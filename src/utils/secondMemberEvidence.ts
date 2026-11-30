const SECOND_MEMBER_EVIDENCE_KEY = 'nesmi_second_member_evidence_v1';
const SECOND_MEMBER_EVIDENCE_VERSION = 1 as const;

export interface SecondMemberEvidenceSummary {
  version: typeof SECOND_MEMBER_EVIDENCE_VERSION;
  secondMemberAdded: boolean;
}

const EMPTY_SUMMARY: SecondMemberEvidenceSummary = {
  version: SECOND_MEMBER_EVIDENCE_VERSION,
  secondMemberAdded: false,
};

function normalizeSummary(value: unknown): SecondMemberEvidenceSummary {
  if (!value || typeof value !== 'object') return { ...EMPTY_SUMMARY };
  const candidate = value as Partial<SecondMemberEvidenceSummary>;
  return {
    version: SECOND_MEMBER_EVIDENCE_VERSION,
    secondMemberAdded:
      candidate.version === SECOND_MEMBER_EVIDENCE_VERSION &&
      candidate.secondMemberAdded === true,
  };
}

export function readSecondMemberEvidence(
  storage: Storage = localStorage,
): SecondMemberEvidenceSummary {
  try {
    const raw = storage.getItem(SECOND_MEMBER_EVIDENCE_KEY);
    return raw ? normalizeSummary(JSON.parse(raw)) : { ...EMPTY_SUMMARY };
  } catch {
    return { ...EMPTY_SUMMARY };
  }
}

export function markSecondMemberAdded(storage: Storage = localStorage): void {
  try {
    const current = readSecondMemberEvidence(storage);
    if (current.secondMemberAdded) return;
    storage.setItem(
      SECOND_MEMBER_EVIDENCE_KEY,
      JSON.stringify({
        version: SECOND_MEMBER_EVIDENCE_VERSION,
        secondMemberAdded: true,
      }),
    );
  } catch {
    // A durable member remains successful if private local evidence cannot be stored.
  }
}

export function exportSecondMemberEvidence(
  storage: Storage = localStorage,
): SecondMemberEvidenceSummary {
  const current = readSecondMemberEvidence(storage);
  return {
    version: current.version,
    secondMemberAdded: current.secondMemberAdded,
  };
}
