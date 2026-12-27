/**
 * Verification suite — plain-language explanations for technical terms.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { V } from '../src/physics';
import { LEVELS, defaultSettings, startLayout } from '../src/game/levels';
import { evaluate } from '../src/game/scoring';
import { explain } from '../src/game/explain';
import { Controls, Readouts, Verdict } from '../src/ui/Panel';
import { TERMS, termMarker } from '../src/ui/Terms';
import { loadShippedTerrain } from './helpers';

const terrain = loadShippedTerrain();
const marked = (html: string) => [...html.matchAll(/data-term="(\w+)"/g)].map((m) => m[1]);

describe('V-19 technical terms are explained', () => {
  it.each(LEVELS.map((l) => [l.id, l] as const))('every term can be opened in the Level %s panel, once per section', (_id, level) => {
    const s = defaultSettings();
    const ev = evaluate(startLayout(level.id), s, level, terrain);
    const verdict = marked(renderToStaticMarkup(<Verdict ev={ev} ex={explain(ev, level)} />));
    const readouts = marked(renderToStaticMarkup(<Readouts ev={ev} level={level} />));
    const controls = marked(renderToStaticMarkup(<Controls settings={s} onChange={() => {}} />));
    expect(new Set([...verdict, ...readouts, ...controls])).toEqual(new Set(Object.keys(TERMS)));
    expect(verdict).toEqual(['mSv', 'EVA', 'regolith']);
    expect(controls).toEqual(['EVA', 'regolith']);
  });
  it('marking a term does not change the words on screen', () => {
    for (const text of [LEVELS[1].brief, 'Regolith moved, then regolith again', '20 mSv of 600 mSv']) {
      expect(renderToStaticMarkup(<>{termMarker()(text)}</>).replace(/<[^>]+>/g, '')).toBe(text);
    }
  });
  it('the mSv explanation uses the real crew limit, and nothing says "safe"', () => {
    expect(TERMS.mSv).toContain(`${V.CREW_LIMIT_NUCLEAR_MSV} mSv`);
    expect(Object.values(TERMS).join(' ')).not.toMatch(/\bsafe\b/i);
  });
});
