import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import { initials } from '../components/layout/Sidebar.jsx';
import { isTopicKey } from '../lib/subjects.js';

/**
 * Dashboard = your profile, for now.
 * FUTURE: streak and activity heatmap (from completedAt), per-module strength,
 *         difficulty split from your notes, recently solved, revision due.
 */
export default function DashboardPage() {
  const { user } = useAuth();
  const { byId } = useProgress();

  const counts = useMemo(() => {
    // Core CS topics share the progress store (keys start with "cs-"), so count them separately.
    const all = Object.entries(byId);
    const problems = all.filter(([id]) => !isTopicKey(id)).map(([, e]) => e);
    const topics = all.filter(([id]) => isTopicKey(id)).map(([, e]) => e);
    return [
      { label: 'Problems done', value: problems.filter((e) => e.done).length },
      { label: 'Core CS topics read', value: topics.filter((e) => e.done).length },
      { label: 'Saved', value: all.filter(([, e]) => e.saved).length },
      { label: 'With notes', value: all.filter(([, e]) => e.hasNotes).length },
    ];
  }, [byId]);

  return (
    <div className="page">
      <header className="profile-head">
        <span className="avatar avatar-lg">{initials(user.name || user.username)}</span>
        <div>
          <h1>{user.name || user.username}</h1>
          <p className="muted">
            @{user.username} · {user.email}
            {user.role === 'admin' && <span className="role-badge">Admin</span>}
          </p>
        </div>
      </header>

      <ul className="stat-grid">
        {counts.map((c) => (
          <li key={c.label} className="stat-tile">
            <strong>{c.value}</strong>
            <span>{c.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
