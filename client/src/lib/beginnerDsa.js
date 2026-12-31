// Beginner DSA (Striver A2Z) loader. Content lives in src/content/beginnerDsa/beginner-dsa.json.
// Progress is stored like Core CS topics, under the key "dsa-beg-<slug>", so no server change is needed.

import raw from '../content/beginnerDsa/beginner-dsa.json';

export const TOPIC_PREFIX = 'dsa-beg-';
export const topicKey = (slug) => `${TOPIC_PREFIX}${slug}`;
export const isBeginnerDsaKey = (key) => key.startsWith(TOPIC_PREFIX);

function prepare(data) {
  const steps = data.steps.map((s) => ({
    ...s,
    sections: s.sections.map((sec) => ({
      ...sec,
      items: sec.items.map((item) => ({ ...item, key: topicKey(item.slug), stepTitle: s.title, lecTitle: sec.title })),
    })),
  }));
  const topics = steps.flatMap((s) => s.sections.flatMap((sec) => sec.items));
  return {
    ...data,
    steps,
    topics,
    bySlug: new Map(topics.map((t, i) => [t.slug, i])),
    totalItems: topics.length,
  };
}

let cached;
export function loadBeginnerDsa() {
  if (!cached) cached = prepare(raw);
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
