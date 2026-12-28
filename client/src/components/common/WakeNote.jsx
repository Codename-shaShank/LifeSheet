import { useSlow } from '../../hooks/useSlow.js';

// The API runs on a free host that sleeps when idle, so the first request after a quiet spell
// can take up to a minute. Shown only once a wait has gone on long enough to look broken.
export default function WakeNote({ waiting, after = 3000, className = '' }) {
  const slow = useSlow(waiting, after);
  if (!slow) return null;
  return (
    <p className={`wake-note ${className}`.trim()} role="status">
      Waking up the server. The first visit after a quiet spell can take up to a minute.
    </p>
  );
}
