import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { INSTRUMENTS } from '../config';
import { createDraft } from '../lib/draft';
import { ResultsPage } from './ResultsPage';

describe('ResultsPage', () => {
  it('does not invent an ESMS overall result', () => {
    const instrument = INSTRUMENTS.esms;
    const draft = createDraft(instrument);
    for (const section of instrument.sections) for (const question of section.questions) draft.answers[question.id] = { selfScore: 3, evidenceNote: '', evidenceUrl: '' };
    render(<ResultsPage instrument={instrument} draft={draft} demoMode onRestart={() => undefined} />);
    expect(screen.getByText('Demo mode – data not saved')).toBeInTheDocument();
    expect(screen.getByText('Workbook không định nghĩa phân loại tổng thể')).toBeInTheDocument();
  });
});
