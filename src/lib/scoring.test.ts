import { describe, expect, it } from 'vitest';
import { INSTRUMENTS } from '../config';
import { calculateRound, getClassification, isRoundComplete } from './scoring';
import { createDraft } from './draft';

function filledDraft(id: 'esms' | 'gpas' | 'tccs', score: number) {
  const instrument = INSTRUMENTS[id];
  const draft = createDraft(instrument);
  for (const section of instrument.sections) for (const question of section.questions) draft.answers[question.id] = { selfScore: score, evidenceNote: '', evidenceUrl: '' };
  return draft;
}

describe('scoring', () => {
  it('calculates section means and does not create an ESMS overall', () => {
    const instrument = INSTRUMENTS.esms;
    const draft = filledDraft('esms', 3);
    const result = calculateRound(instrument, draft, 'self');
    expect(result.complete).toBe(true);
    expect(result.sections).toHaveLength(9);
    expect(result.sections[0].score).toBe(3);
    expect(result.overallScore).toBeNull();
    expect(result.classification).toBeNull();
  });

  it('uses continuous half-open band thresholds', () => {
    const instrument = INSTRUMENTS.gpas;
    expect(getClassification(instrument, 1.4999)).toBe('Chưa sẵn sàng');
    expect(getClassification(instrument, 1.5)).toBe('Chuẩn bị');
    expect(getClassification(instrument, 3.4999)).toBe('Đạt chuẩn GPAS');
    expect(getClassification(instrument, 3.5)).toBe('Vượt chuẩn');
    expect(getClassification(instrument, 4.5)).toBe('Mẫu mực APSN');
  });

  it('blocks a partially completed round', () => {
    const instrument = INSTRUMENTS.tccs;
    const draft = createDraft(instrument);
    draft.answers[instrument.sections[0].questions[0].id] = { selfScore: 1, evidenceNote: '', evidenceUrl: '' };
    expect(isRoundComplete(instrument, draft, 'self')).toBe(false);
    expect(calculateRound(instrument, draft, 'self').hasAnswers).toBe(true);
  });
});
