import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, beforeEach } from 'vitest';
import { AssessmentPage } from './AssessmentPage';

describe('AssessmentPage', () => {
  beforeEach(() => localStorage.clear());

  it('opens a workbook flow and keeps rounds isolated', () => {
    render(<MemoryRouter><AssessmentPage instrumentId="tccs" /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu đánh giá' }));
    const radios = screen.getAllByRole('radio');
    fireEvent.click(radios[0]);
    expect(radios[0]).toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Đánh giá độc lập' }));
    expect(screen.getAllByRole('radio')[0]).not.toBeChecked();
  });
});
