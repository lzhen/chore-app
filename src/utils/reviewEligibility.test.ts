import { beforeEach, describe, expect, it } from 'vitest';
import {
  exportReviewEligibility,
  markReviewPromptEligible,
  readReviewEligibility,
} from './reviewEligibility';

describe('review prompt eligibility evidence', () => {
  beforeEach(() => localStorage.clear());

  it('starts ineligible and recovers safely from old or damaged local values', () => {
    expect(readReviewEligibility()).toEqual({ version: 1, reviewPromptEligible: false });

    localStorage.setItem('nesmi_review_eligibility_v1', JSON.stringify({
      version: 0,
      reviewPromptEligible: true,
      householdId: 'private',
    }));
    expect(readReviewEligibility()).toEqual({ version: 1, reviewPromptEligible: false });

    localStorage.setItem('nesmi_review_eligibility_v1', '{not json');
    expect(readReviewEligibility()).toEqual({ version: 1, reviewPromptEligible: false });
  });

  it('records only a monotonic boolean after a successful completion', () => {
    markReviewPromptEligible();
    markReviewPromptEligible();

    expect(JSON.parse(localStorage.getItem('nesmi_review_eligibility_v1') || '{}')).toEqual({
      version: 1,
      reviewPromptEligible: true,
    });
    expect(exportReviewEligibility()).toEqual({
      version: 1,
      reviewPromptEligible: true,
    });
  });

  it('does not interrupt completion when local evidence storage is unavailable', () => {
    const denied = {
      getItem: () => null,
      setItem: () => { throw new Error('denied'); },
    } as unknown as Storage;

    expect(() => markReviewPromptEligible(denied)).not.toThrow();
    expect(exportReviewEligibility(denied)).toEqual({
      version: 1,
      reviewPromptEligible: false,
    });
  });
});
