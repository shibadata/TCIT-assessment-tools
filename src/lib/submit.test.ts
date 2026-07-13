import { describe, expect, it } from 'vitest';
import { INSTRUMENTS } from '../config';
import { createDraft } from './draft';
import { buildPayload, requestSizeBytes } from './submit';

describe('submission contract', () => {
  it('serializes one answer per generated question with stable IDs', () => {
    const instrument = INSTRUMENTS.gpas;
    const draft = createDraft(instrument);
    const first = instrument.sections[0].questions[0];
    draft.answers[first.id] = { selfScore: 3, evidenceNote: 'note', evidenceUrl: '' };
    const payload = buildPayload(instrument, draft, ['self']);
    expect(payload.answers).toHaveLength(30);
    expect(payload.answers[0]).toMatchObject({ section_id: first.id.replace(/\.q\d+$/, ''), question_id: first.id, self_score: 3 });
    expect(requestSizeBytes(JSON.stringify(payload))).toBeGreaterThan(0);
  });
});
