const CONFIG = {
  TOKEN: 'CHANGE_ME',
  MAX_PAYLOAD_BYTES: 512 * 1024,
  RATE_LIMIT_SECONDS: 10,
};

const RAW_HEADERS = [
  'timestamp', 'submission_id', 'instrument_id', 'schema_version', 'round_type',
  'section_id', 'section_order', 'question_id', 'question_order', 'score',
  'evidence_note', 'evidence_url', 'section_score', 'overall_score',
  'classification', 'session_id',
];

function jsonResponse(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

function errorResponse(code) {
  return jsonResponse({ ok: false, error: code });
}

function doPost(e) {
  try {
    if (!e || !e.postData || typeof e.postData.contents !== 'string') return errorResponse('invalid_request');
    const raw = e.postData.contents;
    if (Utilities.newBlob(raw).getBytes().length > CONFIG.MAX_PAYLOAD_BYTES) return errorResponse('payload_too_large');
    const request = JSON.parse(raw);
    const checked = validateRequest(request);
    if (!checked.ok) return errorResponse(checked.error);

    const instrument = INSTRUMENT_MANIFEST[request.payload.instrument_id];
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) return errorResponse('busy');
    try {
      const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = spreadsheet.getSheetByName(instrument.tabName);
      if (!sheet) return errorResponse('target_tab_missing');
      if (hasSubmissionId(sheet, request.payload.submission_id)) return jsonResponse({ ok: true, duplicate: true });
      if (!headersMatch(sheet)) return errorResponse('invalid_header');
      const cache = CacheService.getScriptCache();
      const rateKey = `tcit_assessment_rate_${request.sessionId}`;
      if (cache.get(rateKey)) return errorResponse('rate_limited');
      const rows = buildRows(request, instrument);
      if (rows.length === 0) return errorResponse('no_rows');
      const startRow = Math.max(sheet.getLastRow() + 1, 2);
      sheet.getRange(startRow, 1, rows.length, RAW_HEADERS.length).setValues(rows);
      cache.put(rateKey, '1', CONFIG.RATE_LIMIT_SECONDS);
      return jsonResponse({ ok: true, rows: rows.length });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return errorResponse('server_error');
  }
}

function validateRequest(request) {
  if (!request || request.action !== 'submit_assessment') return { ok: false, error: 'invalid_action' };
  if (CONFIG.TOKEN && request.token !== CONFIG.TOKEN) return { ok: false, error: 'invalid_token' };
  if (typeof request.website !== 'string' || request.website !== '') return { ok: false, error: 'honeypot_triggered' };
  if (typeof request.sessionId !== 'string' || request.sessionId.length < 8 || request.sessionId.length > 200) return { ok: false, error: 'invalid_session' };
  const payload = request.payload;
  if (!payload || typeof payload !== 'object') return { ok: false, error: 'invalid_payload' };
  if (typeof payload.submission_id !== 'string' || !payload.submission_id || payload.submission_id.length > 200) return { ok: false, error: 'invalid_submission_id' };
  const instrument = INSTRUMENT_MANIFEST[payload.instrument_id];
  if (!instrument) return { ok: false, error: 'unknown_instrument' };
  if (payload.schema_version !== instrument.schemaVersion) return { ok: false, error: 'wrong_schema_version' };
  if (!Array.isArray(payload.completed_rounds) || payload.completed_rounds.length < 1 || payload.completed_rounds.some((round) => round !== 'self' && round !== 'independent') || new Set(payload.completed_rounds).size !== payload.completed_rounds.length) return { ok: false, error: 'invalid_completed_rounds' };
  if (!Array.isArray(payload.answers) || payload.answers.length !== instrument.expectedQuestions) return { ok: false, error: 'wrong_question_count' };

  const questionMap = questionManifest(instrument);
  const seen = {};
  for (const answer of payload.answers) {
    if (!answer || typeof answer.question_id !== 'string' || seen[answer.question_id]) return { ok: false, error: 'duplicate_or_invalid_question' };
    const expected = questionMap[answer.question_id];
    if (!expected || answer.section_id !== expected.sectionId) return { ok: false, error: 'unknown_question' };
    seen[answer.question_id] = true;
    if (typeof answer.evidence_note !== 'string' || answer.evidence_note.length > 2000) return { ok: false, error: 'invalid_evidence_note' };
    if (typeof answer.evidence_url !== 'string' || answer.evidence_url.length > 500 || (answer.evidence_url && !validEvidenceUrl(answer.evidence_url))) return { ok: false, error: 'invalid_evidence_url' };
    if (!validScore(answer.self_score, instrument) || !validScore(answer.independent_score, instrument)) return { ok: false, error: 'invalid_score' };
    if (payload.completed_rounds.indexOf('self') >= 0 && answer.self_score === undefined) return { ok: false, error: 'partial_round' };
    if (payload.completed_rounds.indexOf('independent') >= 0 && answer.independent_score === undefined) return { ok: false, error: 'partial_round' };
    if (payload.completed_rounds.indexOf('self') < 0 && answer.self_score !== undefined) return { ok: false, error: 'partial_round' };
    if (payload.completed_rounds.indexOf('independent') < 0 && answer.independent_score !== undefined) return { ok: false, error: 'partial_round' };
  }
  if (Object.keys(seen).length !== instrument.expectedQuestions) return { ok: false, error: 'wrong_question_set' };
  return { ok: true };
}

function validScore(value, instrument) {
  return value === undefined || (typeof value === 'number' && Number.isInteger(value) && value >= instrument.minScore && value <= instrument.maxScore);
}

function validEvidenceUrl(value) {
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname);
  } catch (err) {
    return false;
  }
}

function questionManifest(instrument) {
  const map = {};
  instrument.sections.forEach((section) => section.questionIds.forEach((questionId, index) => {
    map[questionId] = { sectionId: section.id, sectionOrder: section.order, questionOrder: index + 1 };
  }));
  return map;
}

function hasSubmissionId(sheet, submissionId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  return sheet.getRange(2, 2, lastRow - 1, 1).getValues().some((row) => row[0] === submissionId);
}

function headersMatch(sheet) {
  const actual = sheet.getRange(1, 1, 1, RAW_HEADERS.length).getValues()[0];
  return RAW_HEADERS.every((header, index) => actual[index] === header);
}

function buildRows(request, instrument) {
  const payload = request.payload;
  const questions = questionManifest(instrument);
  const answers = {};
  payload.answers.forEach((answer) => { answers[answer.question_id] = answer; });
  const rows = [];
  payload.completed_rounds.forEach((round) => {
    const sectionScores = {};
    instrument.sections.forEach((section) => {
      const scores = section.questionIds.map((id) => round === 'self' ? answers[id].self_score : answers[id].independent_score);
      sectionScores[section.id] = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    });
    const overall = instrument.overallMode ? Object.values(sectionScores).reduce((sum, score) => sum + score, 0) / instrument.sections.length : null;
    const classification = overall === null ? null : classify(instrument.bands, overall);
    payload.answers.forEach((answer) => {
      const meta = questions[answer.question_id];
      const score = round === 'self' ? answer.self_score : answer.independent_score;
      rows.push([new Date(), payload.submission_id, payload.instrument_id, payload.schema_version, round, meta.sectionId, meta.sectionOrder, answer.question_id, meta.questionOrder, score, answer.evidence_note, answer.evidence_url, sectionScores[meta.sectionId], overall, classification, request.sessionId]);
    });
  });
  return rows;
}

function classify(bands, score) {
  for (const band of bands) if (score >= band.min && (band.max === null || score < band.max)) return band.label;
  return null;
}
