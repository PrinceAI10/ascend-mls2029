// ASCEND: retain answer meaning when changing option order.
// Questions that refer to positions rather than answer text must remain intact.
export function canReorderOptions(item) {
  if (!item || !Array.isArray(item.o) || item.o.length < 2 ||
      item.o.some(o => typeof o !== "string" || !o.trim()) ||
      !Number.isInteger(item.a) || item.a < 0 || item.a >= item.o.length ||
      new Set(item.o.map(o => o.trim().toLowerCase())).size !== item.o.length) return false;
  const positional = /\b(?:all|none|both|neither|any)\s+of\s+(?:the\s+)?(?:above|below|preceding|following)\b|\b(?:both|either|neither)\s+(?:option\s+)?[A-D]\s+(?:and|or|nor)\s+(?:option\s+)?[A-D]\s*(?:only)?[.!]?\s*$|\b[A-D]\s+(?:and|or)\s+[A-D]\s+only\b|\b(?:option|choice|answer)\s+[A-D]\b/i;
  // Explicit option references in a stem or explanation would become stale.
  return ![item.q, ...item.o, item.w].some(s => typeof s === "string" && positional.test(s));
}

export function reorderQuestion(item, random = Math.random) {
  if (!canReorderOptions(item)) return item;
  const order = item.o.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...item, o: order.map(i => item.o[i]), a: order.indexOf(item.a) };
}

export function questionSetSignature(questions) {
  return JSON.stringify(questions.map(q => [q.q, q.o, q.a]));
}

// Only migrate a saved answer if its complete original question-set identity
// matches. Changing the syllabus or an answer key invalidates old scores.
export function restoreDailySession(saved, questions, legacyQuestions, dateKey, courseId) {
  if (!saved || saved.tk !== dateKey || saved.courseId !== courseId ||
      !Array.isArray(saved.answers) || saved.answers.length !== questions.length ||
      !questions.length) return null;
  const current = saved.signature === questionSetSignature(questions);
  const legacy = !current && saved.signature === questionSetSignature(legacyQuestions) &&
    legacyQuestions.length === questions.length &&
    legacyQuestions.every((q, i) => {
      const next = questions[i];
      return q.q === next.q && q.o.length === next.o.length &&
        q.o[q.a] === next.o[next.a] && (q.o.every((o, j) => o === next.o[j]) ||
        (new Set(q.o).size === q.o.length && q.o.every(o => next.o.includes(o))));
    });
  if (!current && !legacy) return null;
  const answers = saved.answers.map((a, i) => {
    if (!Number.isInteger(a) || a < 0 || a >= questions[i].o.length) return null;
    if (current || legacyQuestions[i].o.every((o, j) => o === questions[i].o[j])) return a;
    const mapped = questions[i].o.indexOf(legacyQuestions[i].o[a]);
    return mapped >= 0 ? mapped : null;
  });
  const qIndex = Number.isInteger(saved.qIndex) ? Math.max(0, Math.min(saved.qIndex, questions.length-1)) : 0;
  return { answers, qIndex, finished: !!saved.finished && answers.every(a => a !== null) };
}
