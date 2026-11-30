import { beforeEach, describe, expect, it } from 'vitest';
import {
  exportFirstChoreEvidence,
  markFirstChoreCreated,
  readFirstChoreEvidence,
} from './firstChoreEvidence';

describe('first-chore local evidence', () => {
  beforeEach(() => localStorage.clear());

  it('fails closed for missing, old, damaged, or non-boolean values', () => {
    expect(readFirstChoreEvidence()).toEqual({ version: 1, firstChoreCreated: false });

    for (const value of [
      { version: 0, firstChoreCreated: true, householdId: 'private' },
      { version: 1, firstChoreCreated: 'yes' },
      { version: 1 },
    ]) {
      localStorage.setItem('nesmi_first_chore_evidence_v1', JSON.stringify(value));
      expect(readFirstChoreEvidence()).toEqual({ version: 1, firstChoreCreated: false });
    }

    localStorage.setItem('nesmi_first_chore_evidence_v1', '{not json');
    expect(readFirstChoreEvidence()).toEqual({ version: 1, firstChoreCreated: false });
  });

  it('records and exports only a monotonic boolean', () => {
    markFirstChoreCreated();
    markFirstChoreCreated();

    expect(JSON.parse(localStorage.getItem('nesmi_first_chore_evidence_v1') || '{}')).toEqual({
      version: 1,
      firstChoreCreated: true,
    });
    expect(exportFirstChoreEvidence()).toEqual({
      version: 1,
      firstChoreCreated: true,
    });
  });

  it('cannot interrupt a successful chore when local storage is unavailable', () => {
    const denied = {
      getItem: () => null,
      setItem: () => { throw new Error('denied'); },
    } as unknown as Storage;

    expect(() => markFirstChoreCreated(denied)).not.toThrow();
    expect(exportFirstChoreEvidence(denied)).toEqual({
      version: 1,
      firstChoreCreated: false,
    });
  });
});
