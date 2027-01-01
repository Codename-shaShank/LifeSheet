import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, Bookmark, BookOpenCheck, ExternalLink, FileText, History, PlaySquare, SquarePen } from 'lucide-react';
import Breadcrumb from '../components/common/Breadcrumb.jsx';
import CopyButton from '../components/core/CopyButton.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import NoteBody from '../components/core/NoteBody.jsx';
import NotesModal from '../components/sheet/NotesModal.jsx';
import { TOPIC_NOTES_SCHEMA } from '../content/topicNotesSchema.js';
import { LANGUAGES, fillPrompt, youtubeSearchUrl } from '../content/beginnerDsa/promptTemplate.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { loadBeginnerDsa } from '../lib/beginnerDsa.js';

const PLATFORM_LABEL = {
  leetcode: 'LeetCode',
  gfg: 'GeeksforGeeks',
  codeforces: 'Codeforces',
  codingninjas: 'Coding Ninjas',
};

export default function BeginnerDsaTopicPage() {
  const { topicId } = useParams();
  const data = loadBeginnerDsa();
  const progress = useProgress();
  const [lang, setLang] = usePersistentState('lifesheet:dsa-lang', 'cpp');
  const [notesOpen, setNotesOpen] = useState(false);

  const i = data.bySlug.get(topicId);
  if (i === undefined) {
    return (
      <div className="page">
        <EmptyState
          icon={FileText}
          title="Topic not found"
          body="It may have been renamed or isn't added yet. Head back and pick another."
          action={<Link to="/beginner-dsa" className="btn">Back to Beginner DSA</Link>}
        />
      </div>
    );
  }

  const item = data.topics[i];
  const prev = data.topics[i - 1];
  const next = data.topics[i + 1];
  const entry = progress.get(item.key);

  const languageLabel = useMemo(() => LANGUAGES.find((l) => l.id === lang)?.label ?? 'C++', [lang]);
  const prompt = useMemo(
    () => fillPrompt(item.title, item.question, languageLabel),
    [item.title, item.question, languageLabel],
  );
  const ytUrl = useMemo(() => youtubeSearchUrl(item.title, lang), [item.title, lang]);
  const ytLabel = `Youtube search: ${item.title} in ${languageLabel} DSA for beginners`;

  return (
    <div className="page problem-page">
      <Breadcrumb
        items={[
          { label: 'Prep Hub', to: '/prep' },
          { label: 'Beginner DSA', to: '/beginner-dsa' },
          { label: item.title },
        ]}
      />

      <div className="problem-layout is-single">
        <article className="problem-main">
          <header className="problem-head is-sticky">
            <div className="problem-head-inner">
              <p className="problem-module">
                Step {item.stepTitle ? `· ${item.stepTitle}` : ''}{item.lecTitle ? ` · ${item.lecTitle}` : ''}
              </p>
              <h1>
                {item.title}
                {item.label && (
                  <span className={`label-pill label-${item.label.toLowerCase()}`}>{item.label}</span>
                )}
              </h1>
              <div className="problem-actions">
                <button
                  type="button"
                  className={`btn${entry.done ? ' btn-success' : ''}`}
                  onClick={() => progress.toggleRead(item.key)}
                  aria-pressed={entry.done}
                >
                  <BookOpenCheck size={15} /> {entry.done ? 'Read' : 'Mark as read'}
                </button>
                <button
                  type="button"
                  className={`btn${entry.revised ? ' btn-success' : ''}`}
                  onClick={() => progress.toggleRevised(item.key)}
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
                  onClick={() => progress.toggleSaved(item.key)}
                  aria-pressed={entry.saved}
                >
                  <Bookmark size={15} fill={entry.saved ? 'currentColor' : 'none'} /> {entry.saved ? 'Saved' : 'Save'}
                </button>
                <a
                  href={ytUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-youtube"
                  title={ytLabel}
                  aria-label={ytLabel}
                >
                  <PlaySquare size={15} /> YouTube
                </a>
              </div>
            </div>
          </header>

          {/* Problem */}
          <section className="problem-section dsa-card">
            <div className="dsa-card-head">
              <h2>Problem</h2>
              <CopyButton text={item.question} label="Copy problem" />
            </div>
            <p className="prose">{item.question}</p>

            {item.examples?.length > 0 && (
              <div className="dsa-examples">
                {item.examples.map((ex, idx) => (
                  <div key={idx} className="dsa-example">
                    <p className="dsa-example-title">Example {idx + 1}</p>
                    <p>
                      <strong>Input:</strong> <code>{ex.input}</code>
                    </p>
                    <p>
                      <strong>Output:</strong> <code>{ex.output}</code>
                    </p>
                    {ex.explanation && (
                      <p className="prose">
                        <strong>Explanation:</strong> {ex.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Copy-this-to-your-LLM prompt with language tabs */}
          <section className="problem-section dsa-card">
            <div className="dsa-card-head">
              <h2>Try it before reading the solution</h2>
              <CopyButton text={prompt} label="Copy prompt" />
            </div>
            <p className="hint">
              Pick your language, then paste this into your favourite LLM. It asks for a beginner-friendly explanation
              with intuition, dry run, code and complexity — tailored to the named algorithm.
            </p>
            <div className="dsa-lang-tabs" role="tablist" aria-label="Programming language">
              {LANGUAGES.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  role="tab"
                  aria-selected={lang === l.id}
                  className={`dsa-lang-tab${lang === l.id ? ' is-active' : ''}`}
                  onClick={() => setLang(l.id)}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <pre className="dsa-prompt" aria-label="Prompt preview">
              <code>{prompt}</code>
            </pre>
          </section>

          {/* Striver's explanation */}
          {Array.isArray(item.explanation) && item.explanation.length > 0 && (
            <section className="problem-section">
              <h2>Explanation</h2>
              <NoteBody blocks={item.explanation} />
              {item.striverBlogUrl && (
                <p className="hint dsa-source">
                  Source:{' '}
                  <a href={item.striverBlogUrl} target="_blank" rel="noopener noreferrer">
                    Read the full post on takeuforward.org <ExternalLink size={12} />
                  </a>
                </p>
              )}
            </section>
          )}

          {/* Practice links */}
          {item.links?.length > 0 && (
            <section className="problem-section">
              <h2>Practice</h2>
              <div className="chips">
                {item.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chip"
                  >
                    {PLATFORM_LABEL[link.platform] ?? link.platform}
                    {link.difficulty ? ` · ${link.difficulty}` : ''} <ExternalLink size={12} />
                  </a>
                ))}
              </div>
            </section>
          )}

          <nav className="topic-nav" aria-label="Topics">
            {prev ? (
              <Link to={`/beginner-dsa/${prev.slug}`} className="btn btn-ghost">
                <ArrowLeft size={15} /> {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={`/beginner-dsa/${next.slug}`} className="btn btn-ghost">
                {next.title} <ArrowRight size={15} />
              </Link>
            ) : (
              <Link to="/beginner-dsa" className="btn btn-ghost">
                Back to Beginner DSA <ArrowRight size={15} />
              </Link>
            )}
          </nav>
        </article>
      </div>

      {notesOpen && (
        <NotesModal
          problem={{ id: item.key, title: item.title }}
          schema={TOPIC_NOTES_SCHEMA}
          onClose={() => setNotesOpen(false)}
        />
      )}
    </div>
  );
}
