// Checks every Core CS subject file in src/content/subjects/ (or the files passed as arguments).
//   npm run check:subjects                      → all subjects
//   npm run check:subjects -- path/to/dbms.json → just that file
// Exits with code 1 and lists every problem if anything is off.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(here, '..', 'src', 'content', 'subjects');
const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => path.join(dir, f));

const SLUG = /^[a-z0-9][a-z0-9-]*$/;
const BLOCKS = ['h', 'p', 'list', 'code', 'table'];
// Text is rendered by React (escaped), so `List<T>` or `<stdio.h>` is fine; only markdown links are unsupported.
const INLINE_OK = (s) => typeof s === 'string' && !/\[[^\]]+\]\(https?:[^)]+\)/.test(s);
let failed = false;

for (const file of files) {
  const problems = [];
  let subject;
  try {
    subject = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    console.log(`✗ ${file}: not valid JSON (${err.message})`);
    failed = true;
    continue;
  }

  const expectedId = path.basename(file, '.json');
  if (subject.id !== expectedId) problems.push(`subject id "${subject.id}" should match the file name "${expectedId}"`);
  for (const k of ['title', 'description']) if (!subject[k]) problems.push(`missing subject ${k}`);
  if (!Array.isArray(subject.sections) || !subject.sections.length) problems.push('no sections');

  const sectionIds = new Set();
  const topicIds = new Set();
  let topicCount = 0;
  let questionCount = 0;

  for (const s of subject.sections ?? []) {
    const where = `section ${s.id}`;
    if (!SLUG.test(s.id ?? '')) problems.push(`${where}: bad id`);
    if (s.id === 'final') problems.push(`${where}: "final" is reserved for the final quiz`);
    if (sectionIds.has(s.id)) problems.push(`${where}: duplicate section id`);
    sectionIds.add(s.id);
    if (!s.title) problems.push(`${where}: missing title`);
    if (!s.topics?.length) problems.push(`${where}: no topics`);

    for (const t of s.topics ?? []) {
      const tw = `topic ${t.id}`;
      topicCount += 1;
      if (!SLUG.test(t.id ?? '')) problems.push(`${tw}: bad id (lowercase letters, digits, hyphens)`);
      if (topicIds.has(t.id)) problems.push(`${tw}: duplicate topic id`);
      topicIds.add(t.id);
      if (t.id && t.id.length + subject.id.length > 150) problems.push(`${tw}: id too long`);
      for (const k of ['title', 'summary']) if (!t[k]) problems.push(`${tw}: missing ${k}`);
      if (!t.body?.length) problems.push(`${tw}: empty body`);
      for (const b of t.body ?? []) {
        const keys = Object.keys(b).filter((k) => k !== 'lang');
        if (keys.length !== 1 || !BLOCKS.includes(keys[0])) {
          problems.push(`${tw}: bad block ${JSON.stringify(b).slice(0, 70)}`);
          continue;
        }
        if (b.lang && !b.code) problems.push(`${tw}: "lang" only belongs on code blocks`);
        if (b.p !== undefined && !INLINE_OK(b.p)) problems.push(`${tw}: paragraph has a markdown link (not supported)`);
        if (b.list && (!Array.isArray(b.list) || !b.list.every(INLINE_OK))) problems.push(`${tw}: list items must be plain strings`);
        if (b.table) {
          const { head, rows } = b.table;
          if (!Array.isArray(head) || !Array.isArray(rows)) problems.push(`${tw}: table needs head and rows`);
          else if (!rows.every((r) => Array.isArray(r) && r.length === head.length)) problems.push(`${tw}: a table row has the wrong number of cells`);
        }
      }
      if (!t.keyPoints?.length) problems.push(`${tw}: no keyPoints`);
      if (!t.interviewQs?.length) problems.push(`${tw}: no interviewQs`);
      for (const qa of t.interviewQs ?? []) if (!qa.q || !qa.a) problems.push(`${tw}: interview question missing q or a`);
    }

    if (!s.quiz?.length) problems.push(`${where}: no quiz`);
    const positions = [0, 0, 0, 0];
    for (const [i, q] of (s.quiz ?? []).entries()) {
      const qw = `${where} quiz ${i + 1}`;
      questionCount += 1;
      if (!q.q) problems.push(`${qw}: missing question`);
      if (q.options?.length !== 4) problems.push(`${qw}: needs exactly 4 options`);
      else if (new Set(q.options).size !== 4) problems.push(`${qw}: duplicate options`);
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) problems.push(`${qw}: answer must be 0-3`);
      else positions[q.answer] += 1;
      if (!q.explain) problems.push(`${qw}: missing explanation`);
    }
    if (s.quiz?.length >= 6 && Math.max(...positions) > s.quiz.length * 0.6) {
      problems.push(`${where}: correct answers are bunched at one position (${positions.join('/')})`);
    }
  }

  if (problems.length) {
    failed = true;
    console.log(`✗ ${path.basename(file)}: ${problems.length} problem(s)`);
    for (const p of problems) console.log(`   - ${p}`);
  } else {
    console.log(`✓ ${path.basename(file)}: ${subject.sections.length} sections, ${topicCount} topics, ${questionCount} quiz questions`);
  }
}

process.exit(failed ? 1 : 0);
