/**
 * Sample-safety rule shared by the verbal guard and the generated-piece
 * checker: Isaac's name must not sit beside an offering, audience or metric,
 * and no sample may report people trained or reached as if it were a record.
 */
export const NAME = /\bIsaac\b|D['’]C[ée]sares/;
export const CLAIM = /(?<!\p{L})(?:course|workshop|cohort|syllabus|trained|educators|teachers|learners|students|clients?|curso|oficina|turma|ementa|formados|capacitados|educadores|professores|alunos|estudantes|clientes)(?!\p{L})|\b\d+\s*(?:weeks?|months?|years?|semanas?|meses|m[êe]s|anos?)(?!\p{L})|\b\d{1,3}(?:[.,]\d{3})+\b/iu;
export const REPORTED = /(?<!\p{L})(?:educators|teachers|learners|students|people|educadores|professores|alunos|estudantes|pessoas)\s+(?:trained|taught|reached|formad[oa]s|capacitad[oa]s|alcançad[oa]s)(?!\p{L})|\b(?:\d{1,3}(?:[.,]\d{3})+|\d{3,})\s+(?:educators|teachers|learners|students|educadores|professores|alunos|estudantes)(?!\p{L})/iu;

/** Returns one message per offending line, as "file:line: reason". */
export function sampleSafety(text, file) {
  const errors = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (REPORTED.test(line)) errors.push(`${file}:${index + 1}: sample content reports people trained or reached as a record`);
    if (!NAME.test(line)) return;
    const window = lines.slice(Math.max(0, index - 3), index + 4).join(" ");
    if (CLAIM.test(window)) errors.push(`${file}:${index + 1}: Isaac's name sits beside an offering, audience or metric in sample content`);
  });
  return errors;
}
