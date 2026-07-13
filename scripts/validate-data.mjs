import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const expected = {
  esms: { sections: 9, questions: 53, rubric: 6, min: 0, max: 5 },
  gpas: { sections: 9, questions: 30, rubric: 5, min: 1, max: 5 },
  tccs: { sections: 10, questions: 31, rubric: 5, min: 1, max: 5 },
};

const errors = [];
for (const [id, facts] of Object.entries(expected)) {
  const data = JSON.parse(await readFile(resolve(root, `src/data/instruments/${id}.json`), 'utf8'));
  const questions = data.sections.flatMap((section) => section.questions);
  if (data.sections.length !== facts.sections) errors.push(`${id}: sections ${data.sections.length}`);
  if (questions.length !== facts.questions) errors.push(`${id}: questions ${questions.length}`);
  if (data.rubricLevels !== facts.rubric || data.minScore !== facts.min || data.maxScore !== facts.max) errors.push(`${id}: scale metadata mismatch`);
  const sectionIds = new Set();
  const questionIds = new Set();
  for (const section of data.sections) {
    if (sectionIds.has(section.id)) errors.push(`${id}: duplicate section ${section.id}`);
    sectionIds.add(section.id);
    for (const question of section.questions) {
      if (questionIds.has(question.id)) errors.push(`${id}: duplicate question ${question.id}`);
      questionIds.add(question.id);
      const scores = question.rubrics.map((rubric) => rubric.score);
      const expectedScores = Array.from({ length: facts.max - facts.min + 1 }, (_, index) => facts.min + index);
      if (scores.join(',') !== expectedScores.join(',')) errors.push(`${id}: rubric sequence ${question.id}`);
    }
  }
  if (data.overallMode && data.bands.length) {
    const bands = [...data.bands].sort((a, b) => a.min - b.min);
    if (bands[0].min !== facts.min || bands.at(-1).max !== null) errors.push(`${id}: bands do not cover score range`);
    for (let index = 1; index < bands.length; index += 1) if (bands[index - 1].max !== bands[index].min) errors.push(`${id}: band gap at ${bands[index].min}`);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('Data validation passed: ESMS 9/53, GPAS 9/30, TCCS 10/31.');
