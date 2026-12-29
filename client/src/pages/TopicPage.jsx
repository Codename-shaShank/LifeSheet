import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, Bookmark, BookOpenCheck, Check, FileText, History, Send, Sparkles, SquarePen } from 'lucide-react';
import Breadcrumb from '../components/common/Breadcrumb.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import NoteBody, { Inline } from '../components/core/NoteBody.jsx';
import NotesModal from '../components/sheet/NotesModal.jsx';
import { TOPIC_NOTES_SCHEMA } from '../content/topicNotesSchema.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { useContent } from '../hooks/useContent.js';
import { loadSubject } from '../lib/subjects.js';
import { subjectCrumbs } from './SubjectPage.jsx';

export default function TopicPage() {
  const { subjectId, topicId } = useParams();
  const { data: subject, status } = useContent(loadSubject, subjectId);
  const progress = useProgress();
  const [notesOpen, setNotesOpen] = useState(false);

  if (status === 'loading') return <div className="page" aria-busy="true" />;

  const i = subject?.index.get(topicId);
  if (i === undefined) {
    return (
      <div className="page">
        <EmptyState
          icon={FileText}
          title="Topic not found"
          body="It may have been renamed. Find it again from the subject page."
          action={<Link to={subject ? `/core/${subjectId}` : '/prep?collection=core-cs'} className="btn">Back</Link>}
        />
      </div>
    );
  }

  const topic = subject.topics[i];
  const prev = subject.topics[i - 1];
  const next = subject.topics[i + 1];
  const section = subject.sections.find((s) => s.id === topic.sectionId);
  const entry = progress.get(topic.key);

  return (
    <div className="page problem-page">
      <Breadcrumb items={[...subjectCrumbs(subject), { label: topic.title }]} />

      <div className="problem-layout">
        <article className="problem-main">
          <header className="problem-head">
            <p className="problem-module">{section.title}</p>
            <h1>{topic.title}</h1>
            <p className="topic-summary">{topic.summary}</p>
            <div className="problem-actions">
              <button
                type="button"
                className={`btn${entry.done ? ' btn-success' : ''}`}
                onClick={() => progress.toggleRead(topic.key)}
                aria-pressed={entry.done}
              >
                <BookOpenCheck size={15} /> {entry.done ? 'Read' : 'Mark as read'}
              </button>
              <button
                type="button"
                className={`btn${entry.revised ? ' btn-success' : ''}`}
                onClick={() => progress.toggleRevised(topic.key)}
                aria-pressed={entry.revised}
              >
                <History size={15} /> {entry.revised ? 'Revised' : 'Mark as revised'}
              </button>
              <button type="button" className="btn" onClick={() => setNotesOpen(true)}>
                <SquarePen size={15} /> {entry.hasNotes ? 'Edit my notes' : 'Add my notes'}
              </button>
              <button
                type="button"
                className={`btn${entry.saved ? ' is-saved' : ''}`}
                onClick={() => progress.toggleSaved(topic.key)}
                aria-pressed={entry.saved}
              >
                <Bookmark size={15} fill={entry.saved ? 'currentColor' : 'none'} /> {entry.saved ? 'Saved' : 'Save'}
              </button>
            </div>
          </header>

          <section className="problem-section">
            <NoteBody blocks={topic.body} />
          </section>

          {topic.keyPoints?.length > 0 && (
            <section className="problem-section">
              <h2>Key points</h2>
              <ul className="key-points">
                {topic.keyPoints.map((k) => (
                  <li key={k}>
                    <Check size={14} />
                    <span><Inline text={k} /></span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {topic.interviewQs?.length > 0 && (
            <section className="problem-section">
              <h2>Interview questions</h2>
              <p className="hint">Answer out loud first, then open to compare.</p>
              <div className="qa-list">
                {topic.interviewQs.map((qa) => (
                  <details key={qa.q} className="qa">
                    <summary><Inline text={qa.q} /></summary>
                    <p><Inline text={qa.a} /></p>
                  </details>
                ))}
              </div>
            </section>
          )}

          <nav className="topic-nav" aria-label="Topics">
            {prev ? (
              <Link to={`/core/${subject.id}/${prev.id}`} className="btn btn-ghost">
                <ArrowLeft size={15} /> {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={`/core/${subject.id}/${next.id}`} className="btn btn-ghost">
                {next.title} <ArrowRight size={15} />
              </Link>
            ) : (
              <Link to={`/core/${subject.id}`} className="btn btn-ghost">
                Back to {subject.title} <ArrowRight size={15} />
              </Link>
            )}
          </nav>
        </article>

        {/*
          AI is available ONLY here, on Core CS topic notes — never on quizzes or DSA problems.
          FUTURE: this panel POSTs to /api/chat { topicKey, messages } and renders the reply.
          • Server: server/src/routes/chat.js calls the Google Gemini API with GEMINI_API_KEY and
            GEMINI_MODEL from env; the key never reaches the browser.
          • The server accepts only keys that start with "cs-" and match a real topic, and sends the
            topic's notes as context, so it explains the concept rather than answering quiz questions.
          • Guards: requireAuth, a per-user rate limit, and a max message length.
        */}
        <aside className="chat-panel" aria-labelledby="chat-title">
          <header className="chat-head">
            <Sparkles size={16} />
            <h2 id="chat-title">Ask AI about this topic</h2>
            <span className="soon-badge">Soon</span>
          </header>
          <div className="chat-body">
            <p className="muted">
              Ask for a simpler explanation, another example or a follow-up question on {topic.title}. AI help is
              only available on concept notes.
            </p>
          </div>
          <form className="chat-composer" onSubmit={(e) => e.preventDefault()}>
            <textarea rows={2} placeholder="Ask about this concept" disabled aria-label="Message" />
            <button type="submit" className="icon-btn" disabled aria-label="Send">
              <Send size={16} />
            </button>
          </form>
        </aside>
      </div>

      {notesOpen && (
        <NotesModal
          problem={{ id: topic.key, title: topic.title }}
          schema={TOPIC_NOTES_SCHEMA}
          onClose={() => setNotesOpen(false)}
        />
      )}
    </div>
  );
}
