/** Plain-language explanations for technical terms, opened by tapping or pointing at the word. */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { V } from '../physics/constants';

export const TERMS = {
  mSv: `Millisievert: a unit for how much radiation a person receives. Lower is better. The reactor limit in this game is ${V.CREW_LIMIT_NUCLEAR_MSV} mSv.`,
  EVA: 'Extravehicular activity: a moonwalk. This is the time the crew spends outside in spacesuits.',
  ALARA:
    "As Low As Reasonably Achievable: keep radiation as low as you reasonably can, even when you're under the limit.",
  regolith: 'The loose dust and broken rock that covers the Moon. Piled up, it can block radiation.',
  kWe: 'Kilowatts of electricity: how much electrical power the reactor delivers to the base.',
} as const;

export type TermKey = keyof typeof TERMS;

/** Popup size and spacing, px. */
const POPUP_W = 260;
const MARGIN = 8;

function Term({ term, children }: { term: TermKey; children: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const id = useId();
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hover || pinned;

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setHover(false);
      setPinned(false);
    };
    // Close on scrolling, but only if the word really moved: a late scroll event can arrive just after a tap.
    const openedAt = ref.current?.getBoundingClientRect().top ?? 0;
    const onScroll = () => {
      if (Math.abs((ref.current?.getBoundingClientRect().top ?? 0) - openedAt) > 2) close();
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  let popup: ReactNode = null;
  if (open && ref.current) {
    // Fixed to the window, so the scrolling panel cannot cut it off. Opens toward the roomier side.
    const r = ref.current.getBoundingClientRect();
    const left = Math.max(MARGIN, Math.min(r.left, window.innerWidth - POPUP_W - MARGIN));
    const below = r.bottom < window.innerHeight / 2;
    const vertical = below ? { top: r.bottom + MARGIN } : { bottom: window.innerHeight - r.top + MARGIN };
    popup = createPortal(
      <div id={id} role="tooltip" className="term-popup" style={{ left, width: POPUP_W, ...vertical }}>
        <b>{children}</b>
        {TERMS[term]}
      </div>,
      document.body,
    );
  }

  return (
    <>
      <button
        ref={ref}
        type="button"
        className="term"
        data-term={term}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(false)}
        onBlur={() => setPinned(false)}
        onClick={() => {
          if (pinned) setHover(false);
          setPinned(!pinned);
        }}
      >
        {children}
      </button>
      {popup}
    </>
  );
}

/**
 * Returns a function that turns the first use of each term into a tappable word.
 * Create one per section and per render, and call it in reading order.
 */
export function termMarker(): (text: string) => ReactNode {
  const seen = new Set<string>();
  return (text) =>
    text.split(/\b(mSv|EVA|ALARA|[Rr]egolith|kWe)\b/).map((part, i) => {
      const key = part === 'Regolith' ? 'regolith' : part;
      if (i % 2 === 0 || seen.has(key)) return part;
      seen.add(key);
      return (
        <Term key={i} term={key as TermKey}>
          {part}
        </Term>
      );
    });
}
