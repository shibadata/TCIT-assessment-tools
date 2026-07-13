export type InstrumentId = 'esms' | 'gpas' | 'tccs';
export type RoundType = 'self' | 'independent';
export type OverallMode = 'mean_of_sections' | null;

export interface RubricLevel {
  score: number;
  description: string;
}

export interface SourceMetadata {
  sheet: string;
  question_row: number;
  rubric_rows: number[];
}

export interface Question {
  id: string;
  order: number;
  title: string;
  rubrics: RubricLevel[];
  source: SourceMetadata;
}

export interface Section {
  id: string;
  order: number;
  title: string;
  questions: Question[];
}

export interface ClassificationBand {
  min: number;
  max: number | null;
  label: string;
}

export interface Instrument {
  id: InstrumentId;
  title: string;
  shortTitle: string;
  framework: string;
  sourceWorkbook: string;
  schemaVersion: string;
  tabName: string;
  expectedSections: number;
  expectedQuestions: number;
  rubricLevels: number;
  minScore: number;
  maxScore: number;
  overallMode: OverallMode;
  bands: ClassificationBand[];
  sections: Section[];
}

export interface QuestionAnswer {
  selfScore?: number;
  independentScore?: number;
  evidenceNote: string;
  evidenceUrl: string;
}

export interface AssessmentDraft {
  submission_id: string;
  instrument_id: InstrumentId;
  schema_version: string;
  activeSection: number;
  activeRound: RoundType;
  answers: Record<string, QuestionAnswer>;
}

export interface SectionResult {
  sectionId: string;
  sectionTitle: string;
  score: number | null;
  answered: number;
  total: number;
}

export interface RoundResult {
  round: RoundType;
  complete: boolean;
  hasAnswers: boolean;
  sections: SectionResult[];
  overallScore: number | null;
  classification: string | null;
}

export interface SubmissionAnswer {
  section_id: string;
  question_id: string;
  self_score?: number;
  independent_score?: number;
  evidence_note: string;
  evidence_url: string;
}

export interface SubmissionPayload {
  submission_id: string;
  instrument_id: InstrumentId;
  schema_version: string;
  completed_rounds: RoundType[];
  answers: SubmissionAnswer[];
}

export interface SubmitRequest {
  action: 'submit_assessment';
  token: string;
  sessionId: string;
  website: string;
  payload: SubmissionPayload;
}
