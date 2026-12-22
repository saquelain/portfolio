import {useEffect, useRef, type CSSProperties} from 'react';
import {hero, me} from '../content';
import {useMedia} from '../hooks/useMedia';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {asset} from '../lib/asset';
import {easeOutCubic, lerp, pinProgress, range, smoothstep} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {go} from './Header';

/**
 * A broken website that repairs itself. One screenshot of a real site is cut
 * into pieces that all share its frame, so when every piece is home the
 * picture is whole again:
 *
 *   0.00 – 0.08  the site lies in bits beside the headline
 *   0.06 – 0.26  the headline leaves; the bits move to the middle and grow
 *   0.14 – 0.70  each piece squares up and drops into place, one by one
 *   0.70 – 1.00  the finished site holds, with its name and a link
 *
 * The counter is the real number of pieces not yet home.
 */

const STAGE_VH = 400;

/** x0, y0, x1, y1 in screenshot px, then where it starts: dx, dy (share of the frame) and degrees. */
type Cut = [number, number, number, number, number, number, number];
type Sheet = {src: string; w: number; h: number; cuts: Cut[]};

const DESKTOP: Sheet = {
  src: 'hero/homy-d.webp',
  w: 1440,
  h: 900,
  cuts: [
    [0, 515, 480, 900, -0.06, 0.12, -7],
    [960, 515, 1440, 900, 0.05, 0.16, 9],
    [480, 515, 960, 900, 0.03, 0.05, 4],
    [0, 110, 500, 225, -0.05, -0.06, 5],
    [940, 110, 1440, 225, 0.1, 0.05, -8],
    [0, 345, 360, 515, -0.12, -0.03, -11],
    [1080, 345, 1440, 515, 0.08, -0.05, 13],
    [0, 0, 420, 110, 0.02, -0.17, -6],
    [420, 0, 1212, 110, -0.02, -0.08, 3],
    [1212, 0, 1440, 110, 0.03, 0.17, 16],
    [500, 110, 940, 225, 0.22, -0.02, 10],
    [360, 345, 1080, 435, -0.1, 0.11, -4],
    [360, 435, 746, 515, -0.2, 0.24, 12],
    [746, 435, 1080, 515, 0.17, 0.1, -14],
    [0, 225, 645, 345, 0.03, 0.02, -9],
    [645, 225, 956, 345, 0.04, 0.12, 7],
    [956, 225, 1440, 345, -0.04, -0.09, -5],
  ],
};

const PHONE: Sheet = {
  src: 'hero/homy-m.webp',
  w: 390,
  h: 716,
  cuts: [
    [0, 566, 195, 716, -0.16, -0.1, -9],
    [195, 566, 390, 716, 0.2, -0.17, 8],
    [0, 86, 390, 221, 0.18, 0.05, -6],
    [0, 361, 390, 486, 0.12, 0.02, 7],
    [0, 0, 200, 86, -0.2, 0.05, -10],
    [200, 0, 390, 86, 0.26, 0.2, 14],
    [0, 486, 221, 566, -0.22, -0.18, 12],
    [221, 486, 390, 566, 0.2, -0.02, -12],
    [0, 221, 390, 296, -0.16, 0.0, -8],
    [0, 296, 390, 361, 0.06, 0.06, 5],
  ],
};

/** The letters of "reshape": width % and weight. */
const RESHAPE: [string, number, number][] = [
  ['r', 78, 300],
  ['e', 84, 420],
  ['s', 90, 540],
  ['h', 100, 800],
  ['a', 100, 700],
  ['p', 88, 480],
  ['e', 78, 300],
];

export function Repair() {
  const rootRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const wholeRef = useRef<HTMLImageElement>(null);
  const pieceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leftRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLParagraphElement>(null);
  const doneRef = useRef<HTMLParagraphElement>(null);
  const phone = useMedia('(max-width: 767px)');
  const reduced = useReducedMotion();
  const sheet = phone ? PHONE : DESKTOP;

  useEffect(() => {
    const n = sheet.cuts.length;
    return onFrame((time) => {
      const root = rootRef.current;
      const frame = frameRef.current;
      if (!root || !frame) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0) return;
      const vw = window.innerWidth;
      const small = vh < 720; // less room under the headline

      // The headline yields.
      const out = smoothstep(range(p, 0.05, 0.2));
      const copy = copyRef.current!;
      copy.style.opacity = String(1 - out);
      copy.style.transform = phone ? `translate3d(0, ${-out * 14}vh, 0)` : `translate3d(${-out * 12}vw, 0, 0)`;
      copy.style.visibility = out > 0.99 ? 'hidden' : '';

      // The bits come to the middle.
      const mid = smoothstep(range(p, 0.06, 0.3));
      const x = phone ? 0 : lerp(vw * 0.235, 0, mid);
      const y = phone ? lerp(vh * (small ? 0.31 : 0.27), 0, mid) : lerp(vh * 0.02, 0, mid);
      frame.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${lerp(phone ? (small ? 0.46 : 0.66) : 0.56, 1, mid)})`;

      const fw = frame.offsetWidth;
      const fh = frame.offsetHeight;
      const spread = reduced ? 0.35 : 1;
      let home = 0;
      sheet.cuts.forEach(([, , , , dx, dy, deg], i) => {
        const el = pieceRefs.current[i];
        if (!el) return;
        const from = 0.14 + (i / n) * 0.42;
        const k = easeOutCubic(range(p, from, from + 0.14));
        if (k > 0.985) home++;
        const away = 1 - k;
        const float = reduced ? 0 : Math.sin(time / 1700 + i * 1.9) * 5 * away;
        el.style.transform = `translate3d(${dx * fw * spread * away}px, ${dy * fh * spread * away + float}px, 0) rotate(${reduced ? 0 : deg * away}deg)`;
        (el.firstElementChild as HTMLElement).style.opacity = String(Math.min(1, away * 6));
      });

      const whole = home === n;
      wholeRef.current!.style.opacity = whole ? '1' : '0';
      leftRef.current!.textContent = String(n - home);
      wordRef.current!.textContent = n - home === 1 ? 'piece' : 'pieces';
      countRef.current!.style.opacity = String(1 - range(p, 0.66, 0.7));
      const done = range(p, 0.71, 0.76);
      doneRef.current!.style.opacity = String(done);
      doneRef.current!.style.visibility = done < 0.01 ? 'hidden' : 'visible';
    });
  }, [sheet, phone, reduced]);

  return (
    <section id="top" ref={rootRef} data-tone="mat" aria-label="Introduction" className="mat relative text-paper" style={{height: `${STAGE_VH}svh`}}>
      <div className="mat sticky top-0 h-screen-s overflow-clip">
        {/* The site, in pieces. */}
        <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center pt-6">
          <div
            ref={frameRef}
            className="relative will-change-transform"
            style={{aspectRatio: `${sheet.w} / ${sheet.h}`, width: phone ? 'min(82vw, 37svh)' : 'min(76vw, 116svh)', transform: phone ? 'translate3d(0, 27vh, 0) scale(.66)' : 'translate3d(23.5vw, 2vh, 0) scale(.56)'}}
          >
            <div className="absolute inset-0 rounded-[6px] border border-dashed border-paper/35" />
            {sheet.cuts.map(([x0, y0, x1, y1, dx, dy, deg], i) => {
              const w = x1 - x0;
              const h = y1 - y0;
              return (
                <div
                  key={`${sheet.src}${i}`}
                  ref={(el) => {
                    pieceRefs.current[i] = el;
                  }}
                  className="absolute will-change-transform"
                  style={{
                    left: `${(x0 / sheet.w) * 100}%`,
                    top: `${(y0 / sheet.h) * 100}%`,
                    width: `${(w / sheet.w) * 100}%`,
                    height: `${(h / sheet.h) * 100}%`,
                    // First paint, before the loop takes over.
                    transform: `translate(${((dx * sheet.w) / w) * 100}%, ${((dy * sheet.h) / h) * 100}%) rotate(${deg}deg)`,
                  }}
                >
                  <div className="absolute inset-0 shadow-[0_14px_34px_rgb(4_24_20/0.5)]" />
                  <div className="absolute inset-0 overflow-hidden">
                    <img
                      src={asset(sheet.src)}
                      alt=""
                      className="absolute max-w-none"
                      style={{width: `${(sheet.w / w) * 100}%`, left: `${(-x0 / w) * 100}%`, top: `${(-y0 / h) * 100}%`}}
                    />
                  </div>
                </div>
              );
            })}
            {/* The uncut picture covers the hairline joins once everything is home. */}
            <img ref={wholeRef} src={asset(sheet.src)} alt="" className="absolute inset-0 size-full opacity-0" />
          </div>
        </div>

        <div ref={copyRef} className="gutter absolute inset-x-0 top-0 flex flex-col pt-24 md:h-full md:justify-center md:pt-10">
          <h1 className="display text-hero short:text-[2.75rem]">
            <span className="block">I build, </span>
            <span className="block whitespace-nowrap">
              fix &amp;{' '}
              <span className="sr-only">reshape </span>
              <span aria-hidden="true" className="reshape text-mark">
                {RESHAPE.map(([c, w, g], i) => (
                  <i key={i} style={{'--w': `${w}%`, '--g': g} as CSSProperties}>
                    {c}
                  </i>
                ))}
              </span>
            </span>
            <span className="block">the web.</span>
          </h1>
          <p className="mt-5 max-w-[31rem] text-lead text-paper/85 md:mt-7 short:mt-3 short:text-small md:max-w-[min(31rem,36vw)]">{hero.intro}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 md:mt-8 short:mt-3">
            <a href="#contact" onClick={(e) => go(e)} className="btn bg-mark text-ink hover:bg-white">
              Start a project
            </a>
            <a href="#work" onClick={(e) => go(e)} className="link font-semibold">
              See my work
            </a>
          </div>
          {me.availability && <p className="mt-8 text-small text-paper/75 max-md:hidden short:hidden">{me.availability}</p>}
        </div>

        <div className="gutter pointer-events-none absolute inset-x-0 bottom-5 text-center text-small md:bottom-6 md:text-body">
          <p ref={countRef} className="inline-block rounded-full bg-mat px-4 py-1 max-md:bg-mat-deep">
            <span ref={leftRef} className="font-bold text-mark tabular-nums">
              {sheet.cuts.length}
            </span>{' '}
            <span ref={wordRef}>pieces</span> out of place. Scroll to fix it.
          </p>
          <p ref={doneRef} className="pointer-events-auto absolute inset-x-0 bottom-0" style={{opacity: 0, visibility: 'hidden'}}>
            <span className="inline-block bg-mat px-3 py-1">
              Fixed. This is {hero.site.name}, {hero.site.what}.{' '}
              <a href={hero.site.url} target="_blank" rel="noreferrer" className="link font-semibold whitespace-nowrap text-mark max-md:mt-1 max-md:block">
                See it live
              </a>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
