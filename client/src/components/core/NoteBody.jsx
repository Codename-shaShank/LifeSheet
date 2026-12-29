import { Fragment } from 'react';

// Renders topic notes from content/subjects/<id>.json. Blocks: { h } | { p } | { list } | { code, lang } | { table }.
// Inline text supports `code` and **bold** only, so content can never inject HTML.

const INLINE = /(`[^`]+`|\*\*[^*]+\*\*)/g;

export function Inline({ text }) {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 1) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 3) return <strong key={i}>{part.slice(2, -2)}</strong>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function Block({ block }) {
  if (block.h) return <h3 className="note-h">{block.h}</h3>;
  if (block.p) return <p className="note-p"><Inline text={block.p} /></p>;
  if (block.list) {
    return (
      <ul className="note-list">
        {block.list.map((item) => (
          <li key={item}><Inline text={item} /></li>
        ))}
      </ul>
    );
  }
  if (block.code) {
    return (
      <pre className="code-block" data-lang={block.lang}>
        <code>{block.code}</code>
      </pre>
    );
  }
  if (block.table) {
    return (
      <div className="note-table-wrap">
        <table className="note-table">
          <thead>
            <tr>
              {block.table.head.map((h) => (
                <th key={h}><Inline text={h} /></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.table.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c}><Inline text={cell} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return null;
}

export default function NoteBody({ blocks }) {
  return (
    <div className="note-body">
      {blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
    </div>
  );
}
