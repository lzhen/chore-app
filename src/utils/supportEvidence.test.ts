import { beforeEach, describe, expect, it } from 'vitest';
import {
  exportSupportEvidence,
  MAX_SUPPORT_INTENT_COUNT,
  readSupportEvidence,
  recordSupportIntent,
} from './supportEvidence';

describe('support-intent local evidence', () => {
  beforeEach(() => localStorage.clear());

  it('fails closed for missing, old, damaged, non-integer, or out-of-range values', () => {
    expect(readSupportEvidence()).toEqual({ version: 1, supportIntentCount: 0 });
    for (const value of [
      { version: 0, supportIntentCount: 2 },
      { version: 1, supportIntentCount: 1.5 },
      { version: 1, supportIntentCount: -1 },
      { version: 1, supportIntentCount: MAX_SUPPORT_INTENT_COUNT + 1 },
      { version: 1, supportIntentCount: 2, email: 'private@example.test' },
      { version: 1 },
    ]) {
      localStorage.setItem('nesmi_support_evidence_v1', JSON.stringify(value));
      expect(readSupportEvidence()).toEqual({ version: 1, supportIntentCount: 0 });
    }
    localStorage.setItem('nesmi_support_evidence_v1', '{not json');
    expect(readSupportEvidence()).toEqual({ version: 1, supportIntentCount: 0 });
  });

  it('increments, caps, and exports only the two allowlisted fields', () => {
    recordSupportIntent();
    recordSupportIntent();
    expect(exportSupportEvidence()).toEqual({ version: 1, supportIntentCount: 2 });
    expect(Object.keys(exportSupportEvidence())).toEqual(['version', 'supportIntentCount']);

    localStorage.setItem('nesmi_support_evidence_v1', JSON.stringify({
      version: 1,
      supportIntentCount: MAX_SUPPORT_INTENT_COUNT,
    }));
    recordSupportIntent();
    expect(exportSupportEvidence()).toEqual({
      version: 1,
      supportIntentCount: MAX_SUPPORT_INTENT_COUNT,
    });
  });

  it('cannot interrupt the support action when local storage is unavailable', () => {
    const readDenied = {
      getItem: () => { throw new Error('denied'); },
      setItem: () => { throw new Error('denied'); },
    } as unknown as Storage;
    const writeDenied = {
      getItem: () => null,
      setItem: () => { throw new Error('denied'); },
    } as unknown as Storage;

    expect(() => recordSupportIntent(readDenied)).not.toThrow();
    expect(() => recordSupportIntent(writeDenied)).not.toThrow();
    expect(exportSupportEvidence(readDenied)).toEqual({ version: 1, supportIntentCount: 0 });
  });
});
