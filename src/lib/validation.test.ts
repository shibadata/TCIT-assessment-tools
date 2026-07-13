import { describe, expect, it } from 'vitest';
import { INSTRUMENTS } from '../config';
import { validateDraft, validateEvidence, validateInstrument } from './validation';
import { createDraft } from './draft';

describe('configuration and field validation', () => {
  it('accepts all generated instrument configs', () => {
    expect(validateInstrument(INSTRUMENTS.esms)).toEqual([]);
    expect(validateInstrument(INSTRUMENTS.gpas)).toEqual([]);
    expect(validateInstrument(INSTRUMENTS.tccs)).toEqual([]);
  });

  it('rejects invalid evidence URLs and oversized notes', () => {
    expect(validateEvidence({ evidenceNote: 'x'.repeat(2001), evidenceUrl: 'javascript:alert(1)' }).length).toBeGreaterThan(0);
    expect(validateEvidence({ evidenceNote: '', evidenceUrl: 'https://?' }).length).toBeGreaterThan(0);
    expect(validateEvidence({ evidenceNote: '', evidenceUrl: 'https://example.com' })).toEqual([]);
  });

  it('discards malformed drafts instead of accepting partial answer objects', () => {
    const instrument = INSTRUMENTS.esms;
    const draft = createDraft(instrument) as unknown as Record<string, unknown>;
    draft.answers = { 'esms.s01.q01': { selfScore: 3 } };
    expect(validateDraft(draft, instrument)).toBe(false);
  });

  it('rejects non-integer or non-finite scores in a draft', () => {
    const instrument = INSTRUMENTS.gpas;
    const draft = createDraft(instrument) as unknown as Record<string, unknown>;
    draft.answers = { 'gpas.s01.q01': { selfScore: '3', independentScore: Infinity, evidenceNote: '', evidenceUrl: '' } };
    expect(validateDraft(draft, instrument)).toBe(false);
  });
});
