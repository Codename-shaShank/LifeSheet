import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Bookmark, Check, ExternalLink, FileText, SquarePen } from 'lucide-react';
import Breadcrumb from '../components/common/Breadcrumb.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import NotesModal from '../components/sheet/NotesModal.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import { useContent } from '../hooks/useContent.js';
import { loadSheet, loadSolution, sheetCrumbs } from '../lib/content.js';
import { platformOf } from '../lib/platforms.js';

export default function ProblemPage() {
  const { sheetId, problemId } = useParams();
  const { data: sheet, status } = useContent(loadSheet, sheetId);
  const solution = useContent(loadSolution, problemId);
  const progress = useProgress();
  const [notesOpen, setNotesOpen] = useState(false);

  if (status === 'loading') return <div className="page" aria-busy="true" />;

  const hit = sheet?.index.get(problemId);
  if (!hit) {
    return (
      <div className="page">
        <EmptyState
          icon={FileText}
          title="Problem not found"
          body="It may have been renamed in your spreadsheet. Find it again from the sheet."
          action={<Link to={sheet ? `/prep/${sheetId}` : '/prep'} className="btn">Back to the sheet</Link>}
        />
      </div>
    );
  }

  const { problem, moduleId } = hit;
  const moduleTitle = sheet.modules.find((m) => m.id === moduleId)?.title;
  const entry = progress.get(problem.id);
  const doc = solution.data; // { statement?, sections?, code? } from content/solutions/<id>.json

  return (
    <div className="page problem-page">
      <Breadcrumb
        items={[...sheetCrumbs({ ...sheet, id: sheetId }), { label: problem.title }]}
      />

      <div className="problem-layout is-single">
        <article className="problem-main">
          <header className="problem-head">
            <p className="problem-module">{moduleTitle}</p>
            <h1>{problem.title}</h1>
            <div className="problem-actions">
              <button
                type="button"
                className={`btn${entry.done ? ' btn-success' : ''}`}
                onClick={() => progress.toggleDone(problem.id)}
                aria-pressed={entry.done}
              >
                <Check size={15} /> {entry.done ? 'Done' : 'Mark as done'}
              </button>
              {problem.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="btn">
                  Open on {platformOf(l.platform).label} <ExternalLink size={14} />
                </a>
              ))}
              <button type="button" className="btn" onClick={() => setNotesOpen(true)}>
                <SquarePen size={15} /> {entry.hasNotes ? 'Edit notes' : 'Add notes'}
              </button>
              <button
                type="button"
                className={`btn${entry.saved ? ' is-saved' : ''}`}
                onClick={() => progress.toggleSaved(problem.id)}
                aria-pressed={entry.saved}
              >
                <Bookmark size={15} fill={entry.saved ? 'currentColor' : 'none'} /> {entry.saved ? 'Saved' : 'Save'}
              </button>
            </div>
          </header>

          <section className="problem-section">
            <h2>Problem</h2>
            {doc?.statement ? (
              <p className="prose">{doc.statement}</p>
            ) : (
              <p className="placeholder">
                No statement written yet. Add one in <code>content/solutions/{problem.id}.json</code>, or read it on
                the platform.
              </p>
            )}
          </section>

          <section className="problem-section">
            <h2>Solution</h2>
            {doc?.sections?.length ? (
              doc.sections.map((s) => (
                <div key={s.title} className="solution-block">
                  <h3>{s.title}</h3>
                  <p className="prose">{s.body}</p>
                </div>
              ))
            ) : (
              <p className="placeholder">No solution written yet.</p>
            )}
            {doc?.code?.map((c) => (
              <pre key={c.lang} className="code-block" data-lang={c.lang}>
                <code>{c.code}</code>
              </pre>
            ))}
            {/* FUTURE: language tabs for code blocks, and syntax highlighting. */}
          </section>

          {problem.similar.length > 0 && (
            <section className="problem-section">
              <h2>Similar problems</h2>
              <ul className="chips">
                {problem.similar.map((s) => (
                  <li key={`${s.label}-${s.url}`}>
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="chip">
                        {s.label} <ExternalLink size={12} />
                      </a>
                    ) : (
                      <span className="chip is-static">{s.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

      </div>

      {notesOpen && <NotesModal problem={problem} onClose={() => setNotesOpen(false)} />}
    </div>
  );
}
