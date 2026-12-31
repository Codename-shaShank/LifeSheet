// Beginner DSA (Striver A2Z) loader. Each step lives in its own file under
// src/content/beginnerDsa/steps/step-NN-<slug>.json, so one session can add Step 3 while another
// adds Step 4 without touching the same file. Filenames sort naturally (step-01-..., step-02-...).
// Progress is stored like Core CS topics, under the key "dsa-beg-<slug>", so no server change is needed.

import subject from '../content/beginnerDsa/subject.json';

const stepModules = import.meta.glob('../content/beginnerDsa/steps/*.json', {
  eager: true,
  import: 'default',
});

export const TOPIC_PREFIX = 'dsa-beg-';
export const topicKey = (slug) => `${TOPIC_PREFIX}${slug}`;
export const isBeginnerDsaKey = (key) => key.startsWith(TOPIC_PREFIX);

function prepare() {
  const steps = Object.entries(stepModules)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, data]) => ({
      ...data,
      sections: data.sections.map((sec) => ({
        ...sec,
        items: sec.items.map((item) => ({
          ...item,
          key: topicKey(item.slug),
          stepTitle: data.title,
          lecTitle: sec.title,
        })),
      })),
    }));
  const topics = steps.flatMap((s) => s.sections.flatMap((sec) => sec.items));
  return {
    ...subject,
    steps,
    topics,
    bySlug: new Map(topics.map((t, i) => [t.slug, i])),
    totalItems: topics.length,
  };
}

let cached;
export function loadBeginnerDsa() {
  if (!cached) cached = prepare();
  return cached;
}

/** Hub-card and home-page stats derived from the user's progress map. */
export function beginnerDsaStats(data, progress) {
  const steps = data.steps.map((s) => {
    const items = s.sections.flatMap((sec) => sec.items);
    const read = items.filter((t) => progress.get(t.key).done).length;
    const revised = items.filter((t) => progress.get(t.key).revised).length;
    return { step: s.step, read, revised, total: items.length };
  });
  return {
    perStep: new Map(steps.map((s) => [s.step, s])),
    read: steps.reduce((n, s) => n + s.read, 0),
    revised: steps.reduce((n, s) => n + s.revised, 0),
    total: data.totalItems,
  };
}
