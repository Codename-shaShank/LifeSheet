import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/**
 * Small button that copies `text` to the clipboard and flips to "Copied" for 1.5 seconds.
 * Falls back to window.prompt() if the Clipboard API is blocked (e.g. non-HTTPS staging).
 */
export default function CopyButton({ text, label = 'Copy', className = '', size = 14 }) {
  const [state, setState] = useState('idle'); // 'idle' | 'copied' | 'error'

  async function copy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // oldschool fallback so the button still works in insecure contexts
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (!ok) throw new Error('execCommand failed');
      }
      setState('copied');
      setTimeout(() => setState('idle'), 1500);
    } catch {
      setState('error');
      setTimeout(() => setState('idle'), 1500);
    }
  }

  const copied = state === 'copied';
  return (
    <button
      type="button"
      className={`btn btn-ghost copy-btn${copied ? ' is-copied' : ''} ${className}`}
      onClick={copy}
      aria-label={label}
    >
      {copied ? <Check size={size} /> : <Copy size={size} />}
      <span>{copied ? 'Copied' : state === 'error' ? 'Press Ctrl+C' : label}</span>
    </button>
  );
}
