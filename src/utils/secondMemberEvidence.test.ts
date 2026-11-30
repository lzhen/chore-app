import { beforeEach, describe, expect, it } from 'vitest';
import {
  exportSecondMemberEvidence,
  markSecondMemberAdded,
  readSecondMemberEvidence,
} from './secondMemberEvidence';

describe('second-member local evidence', () => {
  beforeEach(() => localStorage.clear());

  it('fails closed for missing, old, damaged, or non-boolean values', () => {
    expect(readSecondMemberEvidence()).toEqual({ version: 1, secondMemberAdded: false });

    for (const value of [
      { version: 0, secondMemberAdded: true, memberId: 'private' },
      { version: 1, secondMemberAdded: 'yes' },
      { version: 1 },
    ]) {
      localStorage.setItem('nesmi_second_member_evidence_v1', JSON.stringify(value));
      expect(readSecondMemberEvidence()).toEqual({ version: 1, secondMemberAdded: false });
    }

    localStorage.setItem('nesmi_second_member_evidence_v1', '{not json');
    expect(readSecondMemberEvidence()).toEqual({ version: 1, secondMemberAdded: false });
  });

  it('records and exports only a monotonic two-field boolean summary', () => {
    markSecondMemberAdded();
    markSecondMemberAdded();

    expect(JSON.parse(localStorage.getItem('nesmi_second_member_evidence_v1') || '{}')).toEqual({
      version: 1,
      secondMemberAdded: true,
    });
    expect(exportSecondMemberEvidence()).toEqual({
      version: 1,
      secondMemberAdded: true,
    });
    expect(Object.keys(exportSecondMemberEvidence())).toEqual(['version', 'secondMemberAdded']);
  });

  it('cannot interrupt a successful member create when local storage is unavailable', () => {
    const readDenied = {
      getItem: () => { throw new Error('denied'); },
      setItem: () => { throw new Error('denied'); },
    } as unknown as Storage;
    const writeDenied = {
      getItem: () => null,
      setItem: () => { throw new Error('denied'); },
    } as unknown as Storage;

    expect(() => markSecondMemberAdded(readDenied)).not.toThrow();
    expect(() => markSecondMemberAdded(writeDenied)).not.toThrow();
    expect(exportSecondMemberEvidence(readDenied)).toEqual({
      version: 1,
      secondMemberAdded: false,
    });
  });
});
