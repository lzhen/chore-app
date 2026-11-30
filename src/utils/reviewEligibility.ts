const REVIEW_ELIGIBILITY_KEY = 'nesmi_review_eligibility_v1';
const REVIEW_ELIGIBILITY_VERSION = 1 as const;

export interface ReviewEligibilitySummary {
  version: typeof REVIEW_ELIGIBILITY_VERSION;
  reviewPromptEligible: boolean;
}

const EMPTY_SUMMARY: ReviewEligibilitySummary = {
  version: REVIEW_ELIGIBILITY_VERSION,
  reviewPromptEligible: false,
};

function normalizeSummary(value: unknown): ReviewEligibilitySummary {
  if (!value || typeof value !== 'object') return { ...EMPTY_SUMMARY };
  const candidate = value as Partial<ReviewEligibilitySummary>;
  return {
    version: REVIEW_ELIGIBILITY_VERSION,
    reviewPromptEligible:
      candidate.version === REVIEW_ELIGIBILITY_VERSION &&
      candidate.reviewPromptEligible === true,
  };
}

export function readReviewEligibility(storage: Storage = localStorage): ReviewEligibilitySummary {
  try {
    const raw = storage.getItem(REVIEW_ELIGIBILITY_KEY);
    return raw ? normalizeSummary(JSON.parse(raw)) : { ...EMPTY_SUMMARY };
  } catch {
    return { ...EMPTY_SUMMARY };
  }
}

export function markReviewPromptEligible(storage: Storage = localStorage): void {
  try {
    const current = readReviewEligibility(storage);
    if (current.reviewPromptEligible) return;
    storage.setItem(
      REVIEW_ELIGIBILITY_KEY,
      JSON.stringify({ version: REVIEW_ELIGIBILITY_VERSION, reviewPromptEligible: true }),
    );
  } catch {
    // Product completion remains successful if private local evidence cannot be stored.
  }
}

export function exportReviewEligibility(storage: Storage = localStorage): ReviewEligibilitySummary {
  const current = readReviewEligibility(storage);
  return {
    version: current.version,
    reviewPromptEligible: current.reviewPromptEligible,
  };
}
