import { SCRIPT_URL, TOKEN } from '../config';
import { getSessionId } from './draft';
import { calculateRound } from './scoring';
import type { AssessmentDraft, Instrument, RoundType, SubmissionPayload, SubmitRequest } from '../types/assessment';

export const MAX_REQUEST_BYTES = 512 * 1024;

export function buildPayload(instrument: Instrument, draft: AssessmentDraft, completedRounds: RoundType[]): SubmissionPayload {
  return {
    submission_id: draft.submission_id,
    instrument_id: instrument.id,
    schema_version: instrument.schemaVersion,
    completed_rounds: completedRounds,
    answers: instrument.sections.flatMap((section) => section.questions.map((question) => {
      const answer = draft.answers[question.id] ?? { evidenceNote: '', evidenceUrl: '' };
      return {
        section_id: section.id,
        question_id: question.id,
        ...(answer.selfScore === undefined ? {} : { self_score: answer.selfScore }),
        ...(answer.independentScore === undefined ? {} : { independent_score: answer.independentScore }),
        evidence_note: answer.evidenceNote,
        evidence_url: answer.evidenceUrl,
      };
    })),
  };
}

export function requestBody(instrument: Instrument, draft: AssessmentDraft, completedRounds: RoundType[]): string {
  const request: SubmitRequest = {
    action: 'submit_assessment',
    token: TOKEN,
    sessionId: getSessionId(),
    website: '',
    payload: buildPayload(instrument, draft, completedRounds),
  };
  return JSON.stringify(request);
}

export function requestSizeBytes(body: string): number {
  return new TextEncoder().encode(body).byteLength;
}

export type SubmitResult = { ok: true; demo: boolean; duplicate?: boolean; payload: SubmissionPayload } | { ok: false; error: string };

export async function submitAssessment(instrument: Instrument, draft: AssessmentDraft, completedRounds: RoundType[]): Promise<SubmitResult> {
  const payload = buildPayload(instrument, draft, completedRounds);
  const body = requestBody(instrument, draft, completedRounds);
  if (requestSizeBytes(body) > MAX_REQUEST_BYTES) return { ok: false, error: 'payload_too_large' };
  if (!SCRIPT_URL) {
    console.info('TCIT assessment demo payload', payload);
    return { ok: true, demo: true, payload };
  }
  try {
    const response = await fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
    const json = await response.json() as { ok?: boolean; duplicate?: boolean; error?: string };
    if (json.ok) return { ok: true, demo: false, duplicate: json.duplicate, payload };
    return { ok: false, error: json.error ?? 'server_rejected' };
  } catch {
    return { ok: false, error: 'network_error' };
  }
}

export function completedRoundsFor(instrument: Instrument, draft: AssessmentDraft): RoundType[] {
  return (['self', 'independent'] as RoundType[]).filter((round) => calculateRound(instrument, draft, round).complete);
}
