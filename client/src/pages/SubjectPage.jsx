import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Bookmark, Check, ChevronDown, ChevronRight, ClipboardCheck, FileText, History, SquarePen, Trophy } from 'lucide-react';
import Breadcrumb from '../components/common/Breadcrumb.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ProgressBar from '../components/common/ProgressBar.jsx';
import NotesModal from '../components/sheet/NotesModal.jsx';
import { TOPIC_NOTES_SCHEMA } from '../content/topicNotesSchema.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { useQuizzes } from '../context/QuizContext.jsx';
import { useContent } from '../hooks/useContent.js';
import { usePersistentSet } from '../hooks/usePersistentState.js';
import { FINAL, PASS_MARK, REVISE_AFTER_DAYS, loadSubject, subjectStats } from '../lib/subjects.js';

export const subjectCrumbs = (subject) => [
  { label: 'Prep Hub', to: '/prep?collection=core-cs' },
  { label: subject.title, to: `/core/${subject.id}` },
];

function TopicRow({ subjectId, topic, entry, onToggleRead, onToggleSaved, onOpenNotes }) {
  return (
    <li className="problem-row">
      <label className="checkbox">
        <input
          type="checkbox"
          checked={entry.done}
          onChange={() => onToggleRead(topic.key)}
          aria-label={`Mark ${topic.title} as read`}
        />
        <span className="checkbox-box" aria-hidden="true">
          <Check size={12} strokeWidth={3} />
        </span>
      </label>

      <Link to={`/core/${subjectId}/${topic.id}`} className="problem-title topic-link">
        {topic.title}
      </Link>

      {entry.revised ? (
        <span className="difficulty-pill d-easy">Revised</span>
      ) : entry.done ? (
        <span className="difficulty-pill d-read">Read</span>
      ) : null}

      <div className="row-actions">
        <Link to={`/core/${subjectId}/${topic.id}`} className="icon-btn" aria-label="Open notes" title="Notes">
          <FileText size={16} strokeWidth={1.8} />
        </Link>
        <button
          type="button"
          className={`icon-btn${entry.hasNotes ? ' has-notes' : ''}`}
          onClick={() => onOpenNotes(topic)}
          aria-label={entry.hasNotes ? 'Edit my notes' : 'Add my notes'}
          title="My notes"
        >
          <SquarePen size={16} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          className={`icon-btn${entry.saved ? ' is-saved' : ''}`}
          onClick={() => onToggleSaved(topic.key)}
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

function QuizRow({ to, label, questions, summary }) {
  const best = summary?.best;
  return (
    <div className="quiz-row">
      <ClipboardCheck size={16} className="quiz-row-icon" />
      <div className="quiz-row-text">
        <strong>{label}</strong>
        <span className="muted">
          {questions} questions
          {summary ? ` · ${summary.attempts} attempt${summary.attempts === 1 ? '' : 's'} · last ${summary.lastScore}/${summary.lastTotal}` : ''}
        </span>
      </div>
      {best != null && <span className={`difficulty-pill ${best >= PASS_MARK ? 'd-easy' : 'd-medium'}`}>Best {best}%</span>}
      <Link to={to} className="btn">
        {summary ? 'Retake' : 'Start quiz'}
      </Link>
    </div>
  );
}

export default function SubjectPage() {
  const { subjectId } = useParams();
  const { data: subject, status } = useContent(loadSubject, subjectId);
  const progress = useProgress();
  const quizzes = useQuizzes();
  const [openSet, toggleOpen] = usePersistentSet(`lifesheet:open:core-${subjectId}`);
  const [notesFor, setNotesFor] = useState(null);

  const stats = useMemo(
    () => subject && subjectStats(subject, progress, quizzes.byId),
    [subject, progress, quizzes.byId],
  );

  if (status === 'loading') return <div className="page" aria-busy="true" />;
  if (!subject) {
    return (
      <div className="page">
        <EmptyState
          icon={FileText}
          title="This subject isn’t available yet"
          body="Its notes and quizzes haven’t been added. Check back soon."
          action={<Link to="/prep?collection=core-cs" className="btn">Back to Core CS</Link>}
        />
      </div>
    );
  }

  const pct = stats.total ? Math.round((stats.read / stats.total) * 100) : 0;

  return (
    <div className="page">
      <Breadcrumb items={[subjectCrumbs(subject)[0], { label: subject.title }]} />

      <header className="sheet-header">
        <div className="sheet-intro">
          <h1>{subject.title}</h1>
          <p className="sheet-description">{subject.description}</p>
        </div>
        <div className="progress-card">
          <span className="overall-label">Topics read</span>
          <div className="progress-line">
            <span className="progress-pct">{pct}%</span>
            <span className="progress-meta">
              {stats.read}/{stats.total} read · {stats.revised} revised
            </span>
          </div>
          <div className="progress-track-wrap">
            <ProgressBar value={stats.read} max={stats.total} label={`${subject.title} topics read`} />
          </div>
          <p className="progress-meta subject-meta">
            {stats.complete}/{subject.sections.length} sections complete
            {stats.quizAvg != null && ` · quiz average ${stats.quizAvg}%`}
          </p>
        </div>
      </header>

      {(progress.status === 'error' || quizzes.status === 'error') && (
        <p className="form-error" role="alert">
          Couldn’t load your progress ({progress.error ?? quizzes.error}). Reload to try again.
        </p>
      )}

      {stats.due.length > 0 && (
        <section className="due-box" aria-labelledby="due-title">
          <h2 id="due-title">
            <History size={15} /> Due for revision
          </h2>
          <p className="muted">Read more than {REVISE_AFTER_DAYS} days ago and not revised yet.</p>
          <ul className="chips">
            {stats.due.map((t) => (
              <li key={t.id}>
                <Link to={`/core/${subject.id}/${t.id}`} className="chip">
                  {t.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="hint subject-hint">
        A section is complete when every topic is read and its quiz best is {PASS_MARK}% or more.
      </p>

      <div className="tree">
        {subject.sections.map((section, i) => {
          const open = openSet.has(section.id);
          const s = stats.sections.get(section.id);
          const childrenId = `core-${subject.id}-${section.id}`;
          return (
            <section key={section.id} className={`tree-module${open ? ' is-open' : ''}`}>
              <button
                type="button"
                className="tree-row tree-row-module"
                aria-expanded={open}
                aria-controls={open ? childrenId : undefined}
                onClick={() => toggleOpen(section.id)}
              >
                <span className="tree-chevron" aria-hidden="true">
                  {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                </span>
                <span className="tree-title">
                  {i + 1}. {section.title}
                  {s.complete && <Check size={14} className="section-done" aria-label="Complete" />}
                </span>
                <ProgressBar value={s.read} max={s.total} size="mini" label={`${section.title} progress`} />
                <span className="tree-count">
                  {s.read}/{s.total}
                </span>
              </button>

              {open && (
                <div className="tree-children" id={childrenId}>
                  <ul className="problem-list">
                    {section.topics.map((t) => (
                      <TopicRow
                        key={t.id}
                        subjectId={subject.id}
                        topic={t}
                        entry={progress.get(t.key)}
                        onToggleRead={progress.toggleRead}
                        onToggleSaved={progress.toggleSaved}
                        onOpenNotes={setNotesFor}
                      />
                    ))}
                  </ul>
                  <QuizRow
                    to={`/core/${subject.id}/quiz/${section.id}`}
                    label="Section quiz"
                    questions={section.quiz.length}
                    summary={quizzes.byId.get(section.quizId)}
                  />
                </div>
              )}
            </section>
          );
        })}
      </div>

      <section className="final-quiz">
        <Trophy size={18} />
        <div className="quiz-row-text">
          <strong>Final {subject.title} quiz</strong>
          <span className="muted">
            {subject.finalQuizSize} random questions from every section. A new mix each time.
          </span>
        </div>
        {stats.finalBest != null && (
          <span className={`difficulty-pill ${stats.finalBest >= PASS_MARK ? 'd-easy' : 'd-medium'}`}>
            Best {stats.finalBest}%
          </span>
        )}
        <Link to={`/core/${subject.id}/quiz/${FINAL}`} className="btn btn-primary">
          {stats.finalBest != null ? 'Retake' : 'Take the final quiz'}
        </Link>
      </section>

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
