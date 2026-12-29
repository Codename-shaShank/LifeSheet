// Notes fields for Core CS topics (OOPS, OS, DBMS, ...). Same rules as notesSchema.js:
// edit this array and the notes popup follows, no backend change needed.

export const TOPIC_NOTES_SCHEMA = [
  { key: 'confidence', label: 'Confidence', type: 'select', options: ['Shaky', 'Okay', 'Solid'], span: 1 },
  { key: 'oneLiner', label: 'In one line', type: 'text', span: 1, placeholder: 'How you’d explain it in an interview' },
  { key: 'example', label: 'My example', type: 'textarea', span: 2, rows: 3, placeholder: 'A real-world or code example you’ll remember' },
  { key: 'confusions', label: 'Where I got confused', type: 'textarea', span: 2, rows: 3, placeholder: 'Gotchas, mix-ups, things to recheck before an interview' },
];
