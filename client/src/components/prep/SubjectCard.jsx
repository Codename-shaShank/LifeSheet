import { Link } from 'react-router';
import { ArrowRight, BookOpenCheck, ClipboardCheck, Layers, Lightbulb } from 'lucide-react';
import ProgressBar from '../common/ProgressBar.jsx';
import { useProgress } from '../../context/ProgressContext.jsx';
import { useQuizzes } from '../../context/QuizContext.jsx';
import { useContent } from '../../hooks/useContent.js';
import { loadSubject, subjectStats } from '../../lib/subjects.js';

/** Core CS subject card on the Prep Hub. `card.soon` shows a disabled "Coming soon" card. */
export default function SubjectCard({ card }) {
  const { data: subject } = useContent(loadSubject, card.soon ? null : card.id);
  const progress = useProgress();
  const quizzes = useQuizzes();
  const stats = subject && subjectStats(subject, progress, quizzes.byId);

  const lines = card.soon
    ? [{ icon: Lightbulb, label: 'Notes and quizzes coming soon' }]
    : [
        { icon: Layers, label: `${subject?.sections.length ?? '–'} Sections` },
        { icon: BookOpenCheck, label: stats ? `${stats.read}/${stats.total} Topics read` : '– Topics' },
        { icon: ClipboardCheck, label: stats?.quizAvg != null ? `Quiz average ${stats.quizAvg}%` : 'No quizzes taken yet' },
      ];

  return (
    <article className={`sheet-card${card.soon ? ' is-soon' : ''}`}>
      <header className="sheet-card-head">
        <span className="sheet-card-icon">
          <Lightbulb size={20} strokeWidth={2.2} />
        </span>
        <h3>{card.title ?? subject?.title}</h3>
        {card.soon && <span className="soon-badge">Soon</span>}
      </header>

      <ul className="sheet-card-stats">
        {lines.map(({ icon: Icon, label }) => (
          <li key={label}>
            <Icon size={13} strokeWidth={1.8} />
            {label}
          </li>
        ))}
        {stats && <ProgressBar value={stats.read} max={stats.total} size="mini" label={`${subject.title} topics read`} />}
      </ul>

      <footer className="sheet-card-foot">
        {card.soon ? (
          <span className="btn" aria-disabled="true">Coming soon</span>
        ) : (
          <Link to={`/core/${card.id}`} className="btn">
            Explore <ArrowRight size={15} />
          </Link>
        )}
      </footer>
    </article>
  );
}
