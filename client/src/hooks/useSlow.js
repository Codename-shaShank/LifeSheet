import { useEffect, useState } from 'react';

/** True once `active` has stayed true for `ms`; back to false as soon as it turns false. */
export function useSlow(active, ms = 3000) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!active) {
      setSlow(false);
      return undefined;
    }
    const timer = setTimeout(() => setSlow(true), ms);
    return () => clearTimeout(timer);
  }, [active, ms]);

  return slow;
}
