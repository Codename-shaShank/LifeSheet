import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Check, ClipboardCheck, RotateCcw, X } from 'lucide-react';
import Breadcrumb from '../components/common/Breadcrumb.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { Inline } from '../components/core/NoteBody.jsx';
import { useQuizzes } from '../context/QuizContext.jsx';
import { useContent } from '../hooks/useContent.js';
import { FINAL, PASS_MARK, loadSubject } from '../lib/subjects.js';
import { subjectCrumbs } from './SubjectPage.jsx';

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** First line is the question; any following lines are code, shown in a code block. */
function QuestionText({ id, n, text }) {
  const [first, ...rest] = text.split('\n');
  // A trailing plain-English line ("Which principle does it violate?") goes after the code.
  const last = rest.at(-1) ?? '';
  const after = rest.length > 1 && /\?$/.test(last.trim()) && !/[;{}]/.test(last) ? rest.pop() : '';
  const code = rest.join('\n').replace(/^\n+/, '');
  return (
    <div id={id} className="quiz-q-text">
      <p>
        <span className="quiz-q-num">{n}.</span> <Inline text={first} />
      </p>
      {code && (
        <pre className="code-block">
          <code>{code}</code>
        </pre>
      )}
      {after && (
        <p className="quiz-q-after">
          <Inline text={after} />
        </p>
      )}
    </div>
  );
}

/** Section quiz: its questions in order. Final quiz: a fresh random mix from every section. */
function buildQuiz(subject, sectionId) {
  if (sectionId === FINAL) {
    const pool = subject.sections.flatMap((s) => s.quiz.map((q) => ({ ...q, from: s.title })));
    return { id: subject.finalQuizId, title: `Final ${subject.title} quiz`, questions: shuffle(pool).slice(0, subject.finalQuizSize) };
  }
  const section = subject.sections.find((s) => s.id === sectionId);
  if (!section) return null;
  return { id: section.quizId, title: `${section.title} quiz`, questions: section.quiz };
}

export default function QuizPage() {
  const { subjectId, sectionId } = useParams();
  const { data: subject, status } = useContent(loadSubject, subjectId);
  if (status === 'loading') return <div className="page" aria-busy="true" />;

  const quiz = subject && buildQuiz(subject, sectionId);
  if (!quiz) {
    return (
      <div className="page">
        <EmptyState
          icon={ClipboardCheck}
          title="Quiz not found"
          body="Pick a quiz from the subject page."
          action={<Link to={subject ? `/core/${subjectId}` : '/prep?collection=core-cs'} className="btn">Back</Link>}
        />
      </div>
    );
  }
  // Keyed so "Try again" starts a clean attempt (and a new mix for the final quiz).
  return <QuizRunner key={quiz.id} subject={subject} sectionId={sectionId} initial={quiz} />;
}

function QuizRunner({ subject, sectionId, initial }) {
  const quizzes = useQuizzes();
  const [quiz, setQuiz] = useState(initial);
  const [picked, setPicked] = useState(() => initial.questions.map(() => -1));
  const [result, setResult] = useState(null); // { score, total, summary? }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const answered = picked.filter((p) => p >= 0).length;
  const total = quiz.questions.length;
  const previous = quizzes.byId.get(quiz.id);

  const choose = (qi, oi) => {
    if (result) return;
    setPicked((prev) => prev.map((p, i) => (i === qi ? oi : p)));
  };

  async function submit(e) {
    e.preventDefault();
    if (answered < total && !window.confirm(`${total - answered} question(s) unanswered. Submit anyway?`)) return;
    const score = quiz.questions.reduce((n, q, i) => n + (picked[i] === q.answer ? 1 : 0), 0);
    setResult({ score, total });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSaving(true);
    setError('');
    try {
      const summary = await quizzes.recordAttempt(quiz.id, { score, total, answers: picked });
      setResult({ score, total, summary });
    } catch (err) {
      setError(`Your score couldn’t be saved: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  function retry() {
    const next = sectionId === FINAL ? buildQuiz(subject, FINAL) : quiz;
    setQuiz(next);
    setPicked(next.questions.map(() => -1));
    setResult(null);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const pct = result ? Math.round((result.score / result.total) * 100) : 0;

  return (
    <div className="page quiz-page">
      <Breadcrumb items={[...subjectCrumbs(subject), { label: quiz.title }]} />

      <header className="quiz-head">
        <h1>{quiz.title}</h1>
        <p className="muted">
          {total} questions · pass mark {PASS_MARK}%
          {previous && ` · best so far ${previous.best}%`}
        </p>
      </header>

      {result && (
        <section className={`quiz-result${pct >= PASS_MARK ? ' is-pass' : ' is-fail'}`} role="status">
          <strong className="quiz-score">
            {result.score}/{result.total} · {pct}%
          </strong>
          <span>
            {pct >= PASS_MARK ? 'Passed. ' : `Below ${PASS_MARK}%. Re-read the topics you missed and try again. `}
            {saving ? 'Saving…' : result.summary ? `Best: ${result.summary.best}% over ${result.summary.attempts} attempt(s).` : ''}
          </span>
          <div className="quiz-result-actions">
            <button type="button" className="btn" onClick={retry}>
              <RotateCcw size={15} /> Try again
            </button>
            <Link to={`/core/${subject.id}`} className="btn btn-ghost">
              Back to {subject.title}
            </Link>
          </div>
        </section>
      )}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={submit}>
        <ol className="quiz-list">
          {quiz.questions.map((q, qi) => {
            const mine = picked[qi];
            return (
              <li key={`${quiz.id}-${q.q}`} className="quiz-q">
                <fieldset disabled={!!result} aria-labelledby={`q-${qi}-text`}>
                  <QuestionText id={`q-${qi}-text`} n={qi + 1} text={q.q} />
                  {q.from && <p className="quiz-from">{q.from}</p>}
                  <div className="quiz-options">
                    {q.options.map((opt, oi) => {
                      let cls = 'quiz-option';
                      if (mine === oi) cls += ' is-picked';
                      if (result && oi === q.answer) cls += ' is-correct';
                      if (result && mine === oi && oi !== q.answer) cls += ' is-wrong';
                      return (
                        <label key={oi} className={cls}>
                          <input
                            type="radio"
                            name={`q-${qi}`}
                            checked={mine === oi}
                            onChange={() => choose(qi, oi)}
                          />
                          <span className="quiz-option-text"><Inline text={opt} /></span>
                          {result && oi === q.answer && <Check size={15} aria-label="Correct answer" />}
                          {result && mine === oi && oi !== q.answer && <X size={15} aria-label="Your answer" />}
                        </label>
                      );
                    })}
                  </div>
                  {result && (
                    <p className="quiz-explain">
                      {mine === -1 ? 'Skipped. ' : ''}
                      <Inline text={q.explain} />
                    </p>
                  )}
                </fieldset>
              </li>
            );
          })}
        </ol>

        {!result && (
          <div className="quiz-submit">
            <span className="muted">
              {answered}/{total} answered
            </span>
            <button type="submit" className="btn btn-primary">
              Submit answers
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
