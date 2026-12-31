import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Bookmark, Check, ChevronDown, ChevronRight, ExternalLink, FileText, SquarePen } from 'lucide-react';
import Breadcrumb from '../components/common/Breadcrumb.jsx';
import ProgressBar from '../components/common/ProgressBar.jsx';
import NotesModal from '../components/sheet/NotesModal.jsx';
import { TOPIC_NOTES_SCHEMA } from '../content/topicNotesSchema.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { usePersistentSet } from '../hooks/usePersistentState.js';
import { beginnerDsaStats, loadBeginnerDsa } from '../lib/beginnerDsa.js';

const PLATFORM_LABEL = { leetcode: 'LC', gfg: 'GFG', codeforces: 'CF', codingninjas: 'CN' };

function ItemRow({ item, entry, onToggleRead, onToggleSaved, onOpenNotes }) {
  return (
    <li className="problem-row">
      <label className="checkbox">
        <input
          type="checkbox"
          checked={entry.done}
          onChange={() => onToggleRead(item.key)}
          aria-label={`Mark ${item.title} as read`}
        />
        <span className="checkbox-box" aria-hidden="true">
          <Check size={12} strokeWidth={3} />
        </span>
      </label>

      <Link to={`/beginner-dsa/${item.slug}`} className="problem-title topic-link">
        {item.title}
      </Link>

      {item.type === 'concept' ? (
        <span className="difficulty-pill d-read">Concept</span>
      ) : entry.revised ? (
        <span className="difficulty-pill d-easy">Revised</span>
      ) : entry.done ? (
        <span className="difficulty-pill d-read">Read</span>
      ) : null}

      <div className="row-actions">
        <Link to={`/beginner-dsa/${item.slug}`} className="icon-btn" aria-label="Open" title="Open">
          <FileText size={16} strokeWidth={1.8} />
        </Link>
        {item.links?.[0] && (
          <a
            href={item.links[0].url}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-btn"
            title={`Practice on ${PLATFORM_LABEL[item.links[0].platform] ?? item.links[0].platform}`}
            aria-label={`Practice on ${item.links[0].platform}`}
          >
            <ExternalLink size={16} strokeWidth={1.8} />
          </a>
        )}
        <button
          type="button"
          className={`icon-btn${entry.hasNotes ? ' has-notes' : ''}`}
          onClick={() => onOpenNotes(item)}
          aria-label={entry.hasNotes ? 'Edit my notes' : 'Add my notes'}
          title="My notes"
        >
          <SquarePen size={16} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          className={`icon-btn${entry.saved ? ' is-saved' : ''}`}
          onClick={() => onToggleSaved(item.key)}
          aria-pressed={entry.saved}
          aria-label={entry.saved ? 'Remove from saved' : 'Save for revision'}
          title="Save for revision"
        >
          <Bookmark size={16} strokeWidth={1.8} fill={entry.saved ? 'currentColor' : 'none'} />
        </button>
      </div>
    </li>
  );
}

export default function BeginnerDsaHomePage() {
  const data = loadBeginnerDsa();
  const progress = useProgress();
  const [openSet, toggleOpen] = usePersistentSet('lifesheet:open:beginner-dsa');
  const [notesFor, setNotesFor] = useState(null);

  const stats = useMemo(() => beginnerDsaStats(data, progress), [data, progress]);
  const pct = data.totalItems ? Math.round((stats.read / data.totalItems) * 100) : 0;

  return (
    <div className="page">
      <Breadcrumb items={[{ label: 'Prep Hub', to: '/prep' }, { label: data.title }]} />

      <header className="sheet-header">
        <div className="sheet-intro">
          <h1>{data.title}</h1>
          <p className="sheet-description">{data.description}</p>
        </div>
        <div className="progress-card">
          <span className="overall-label">Topics read</span>
          <div className="progress-line">
            <span className="progress-pct">{pct}%</span>
            <span className="progress-meta">
              {stats.read}/{data.totalItems} read · {stats.revised} revised
            </span>
          </div>
          <div className="progress-track-wrap">
            <ProgressBar value={stats.read} max={data.totalItems} label="Beginner DSA topics read" />
          </div>
          {data.attribution && (
            <p className="progress-meta subject-meta">
              Follows the {data.attribution.source}.{' '}
              <a href={data.attribution.url} target="_blank" rel="noopener noreferrer">
                Open source sheet
              </a>
            </p>
          )}
        </div>
      </header>

      {progress.status === 'error' && (
        <p className="form-error" role="alert">
          Couldn’t load your progress ({progress.error}). Reload to try again.
        </p>
      )}

      <div className="tree">
        {data.steps.length === 0 && (
          <p className="placeholder">No content yet. Steps will appear here as they're added.</p>
        )}
        {data.steps.map((s) => {
          const open = openSet.has(s.step);
          const stat = stats.perStep.get(s.step);
          return (
            <section key={s.step} className={`tree-module${open ? ' is-open' : ''}`}>
              <button
                type="button"
                className="tree-row tree-row-module"
                aria-expanded={open}
                onClick={() => toggleOpen(s.step)}
              >
                <span className="tree-chevron" aria-hidden="true">
                  {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                </span>
                <span className="tree-title">
                  Step {s.step}. {s.title}
                </span>
                <ProgressBar value={stat.read} max={stat.total} size="mini" label={`Step ${s.step} progress`} />
                <span className="tree-count">
                  {stat.read}/{stat.total}
                </span>
              </button>

              {open &&
                s.sections.map((sec) => (
                  <div key={sec.lec} className="tree-children">
                    <p className="lec-title">
                      Lec {sec.lec} · {sec.title}
                    </p>
                    <ul className="problem-list">
                      {sec.items.map((item) => (
                        <ItemRow
                          key={item.slug}
                          item={item}
                          entry={progress.get(item.key)}
                          onToggleRead={progress.toggleRead}
                          onToggleSaved={progress.toggleSaved}
                          onOpenNotes={setNotesFor}
                        />
                      ))}
                    </ul>
                  </div>
                ))}
            </section>
          );
        })}
      </div>

      {notesFor && (
        <NotesModal
          problem={{ id: notesFor.key, title: notesFor.title }}
          schema={TOPIC_NOTES_SCHEMA}
          onClose={() => setNotesFor(null)}
        />
      )}
    </div>
  );
}
