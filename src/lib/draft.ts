import { DRAFT_PREFIX, SESSION_STORAGE_KEY } from '../config';
import { validateDraft } from './validation';
import type { AssessmentDraft, Instrument, RoundType } from '../types/assessment';

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `tcit-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function draftKey(instrument: Instrument): string {
  return `${DRAFT_PREFIX}:${instrument.id}:${instrument.schemaVersion}`;
}

export function createDraft(instrument: Instrument): AssessmentDraft {
  return {
    submission_id: uuid(),
    instrument_id: instrument.id,
    schema_version: instrument.schemaVersion,
    activeSection: 0,
    activeRound: 'self',
    answers: {},
  };
}

export function loadDraft(instrument: Instrument): AssessmentDraft | null {
  try {
    const raw = localStorage.getItem(draftKey(instrument));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return validateDraft(parsed, instrument) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveDraft(instrument: Instrument, draft: AssessmentDraft): void {
  try {
    localStorage.setItem(draftKey(instrument), JSON.stringify(draft));
  } catch {
    // Draft persistence is best effort in private browsing or quota-constrained contexts.
  }
}

export function clearDraft(instrument: Instrument): void {
  try {
    localStorage.removeItem(draftKey(instrument));
  } catch {
    // Ignore storage errors so the assessment remains usable.
  }
}

export function getSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) return existing;
    const created = uuid();
    localStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return uuid();
  }
}

export function getRoundScoreKey(round: RoundType): 'selfScore' | 'independentScore' {
  return round === 'self' ? 'selfScore' : 'independentScore';
}
