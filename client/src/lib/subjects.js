// Core CS subjects (OOPS, OS, DBMS, ...). One file per subject:
//   src/content/subjects/<subjectId>.json → { id, title, description, finalQuizSize, sections: [
//     { id, title, topics: [{ id, title, summary, body, keyPoints, interviewQs }], quiz: [{ q, options, answer, explain }] } ] }
// Progress is stored like DSA problems, under the key "cs-<subject>-<topic>", so the server needs
// no per-subject code. Quiz scores are stored under "cs-<subject>-<section>" and "cs-<subject>-final".

export const PASS_MARK = 70; // a section is complete when every topic is read and its quiz best is ≥ this
export const REVISE_AFTER_DAYS = 7; // read this long ago and never revised → "due for revision"
export const FINAL = 'final';

export const topicKey = (subjectId, topicId) => `cs-${subjectId}-${topicId}`;
export const quizKey = (subjectId, sectionId) => `cs-${subjectId}-${sectionId}`;
export const isTopicKey = (key) => key.startsWith('cs-');

const files = Object.fromEntries(
  Object.entries(import.meta.glob('../content/subjects/*.json')).map(([file, load]) => [
    file.split('/').pop().replace(/\.json$/, ''),
    load,
  ]),
);

function prepareSubject(raw) {
  const sections = raw.sections.map((s) => ({
    ...s,
    quizId: quizKey(raw.id, s.id),
    topics: s.topics.map((t) => ({ ...t, key: topicKey(raw.id, t.id), sectionId: s.id })),
  }));
  const topics = sections.flatMap((s) => s.topics);
  return {
    ...raw,
    sections,
    topics,
    index: new Map(topics.map((t, i) => [t.id, i])),
    finalQuizId: quizKey(raw.id, FINAL),
    finalQuizSize: Math.min(raw.finalQuizSize ?? 20, sections.reduce((n, s) => n + s.quiz.length, 0)),
  };
}

const cache = new Map();
export function loadSubject(id) {
  if (!cache.has(id)) {
    const file = files[id];
    const promise = file
      ? file()
          .then((m) => prepareSubject(m.default))
          .catch((err) => {
            cache.delete(id);
            throw err;
          })
      : Promise.resolve(null);
    cache.set(id, promise);
  }
  return cache.get(id);
}

const DAY = 24 * 60 * 60 * 1000;

/** Everything the subject page, hub card and dashboard show, from progress + quiz scores. */
export function subjectStats(subject, progress, quizzes) {
  const now = Date.now();
  const sections = subject.sections.map((s) => {
    const read = s.topics.filter((t) => progress.get(t.key).done).length;
    const best = quizzes.get(s.quizId)?.best ?? null;
    return {
      id: s.id,
      read,
      total: s.topics.length,
      best,
      complete: read === s.topics.length && best !== null && best >= PASS_MARK,
    };
  });
  const due = subject.topics.filter((t) => {
    const e = progress.get(t.key);
    return e.done && !e.revised && e.doneAt && now - new Date(e.doneAt).getTime() >= REVISE_AFTER_DAYS * DAY;
  });
  const scored = sections.filter((s) => s.best !== null);
  return {
    sections: new Map(sections.map((s) => [s.id, s])),
    read: sections.reduce((n, s) => n + s.read, 0),
    revised: subject.topics.filter((t) => progress.get(t.key).revised).length,
    total: subject.topics.length,
    complete: sections.filter((s) => s.complete).length,
    quizAvg: scored.length ? Math.round(scored.reduce((n, s) => n + s.best, 0) / scored.length) : null,
    finalBest: quizzes.get(subject.finalQuizId)?.best ?? null,
    due,
  };
}
