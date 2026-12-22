import {useEffect, useRef} from 'react';
import {featured, type Project} from '../content';
import {asset} from '../lib/asset';
import {clamp, pinProgress, range} from '../lib/math';
import {jumpTo, onFrame} from '../lib/scroll';

/**
 * Six projects as a sideways reel. The section pins, the reel slides with the
 * scroll, and the screen nearest the middle is the one in focus.
 */

const SECTION_VH = 480;
const WINDOW = [0.03, 0.97] as const;

export function ProjectLink({p, className = ''}: {p: Project; className?: string}) {
  const href = p.url ?? p.repo;
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`link font-semibold whitespace-nowrap ${className}`}>
      {p.url ? 'Live site' : 'Code'}
      <span className="sr-only">: {p.title}</span>
    </a>
  );
}

export function Reel() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const cardRefs = useRef<HTMLLIElement[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(
    () =>
      onFrame(() => {
        const root = rootRef.current;
        const track = trackRef.current;
        if (!root || !track) return;
        const {p, rect, vh} = pinProgress(root);
        if (rect.bottom < 0 || rect.top > vh) return;

        // Layout positions (offset*), so the reel's own movement never feeds back.
        const vw = document.documentElement.clientWidth;
        const cards = cardRefs.current;
        const mid = (c: HTMLElement) => c.offsetLeft + c.offsetWidth / 2;
        const first = mid(cards[0]);
        const last = mid(cards[cards.length - 1]);
        const k = range(p, ...WINDOW);
        const x = vw / 2 - (first + (last - first) * k);
        track.style.transform = `translate3d(${x}px, 0, 0)`;

        let nearest = 0;
        let best = Infinity;
        cards.forEach((card, i) => {
          const off = (mid(card) + x - vw / 2) / vw;
          const a = clamp(Math.abs(off) * 1.8);
          card.style.opacity = String(1 - a * 0.5);
          card.style.transform = `scale(${1 - a * 0.08})`;
          if (Math.abs(off) < best) {
            best = Math.abs(off);
            nearest = i;
          }
        });
        barRef.current!.style.transform = `scaleX(${k})`;
        countRef.current!.textContent = String(nearest + 1);
      }),
    [],
  );

  // Tabbing to a link inside the reel brings its screen to the middle.
  const reveal = (i: number) => {
    const root = rootRef.current!;
    const k = i / (featured.length - 1);
    const p = WINDOW[0] + k * (WINDOW[1] - WINDOW[0]);
    jumpTo(root.offsetTop + p * (root.offsetHeight - window.innerHeight));
  };

  return (
    <section ref={rootRef} id="work" data-tone="paper" aria-labelledby="work-title" className="relative bg-paper" style={{height: `${SECTION_VH}svh`}}>
      <div className="sticky top-0 flex h-screen-s flex-col justify-center gap-[clamp(1.25rem,4svh,2.75rem)] overflow-clip pt-16 pb-6">
        <div className="gutter flex flex-col gap-4 md:flex-row md:items-end md:justify-between short:sr-only">
          <h2 id="work-title" className="display text-head">
            Things I’ve built and shipped
          </h2>
          <p aria-hidden="true" className="flex shrink-0 items-center gap-4 text-small font-semibold tabular-nums md:pb-2">
            <span>
              <span ref={countRef}>1</span> of {featured.length}
            </span>
            <span className="relative h-1 w-32 bg-ink/15">
              <span ref={barRef} className="absolute inset-0 origin-left bg-mat" style={{transform: 'scaleX(0)'}} />
            </span>
          </p>
        </div>

        <ol ref={trackRef} className="relative flex w-max items-start gap-5 will-change-transform md:gap-10">
          {featured.map((p, i) => (
            <li
              key={p.title}
              ref={(el) => {
                if (el) cardRefs.current[i] = el;
              }}
              onFocus={(e) => e.target.matches(':focus-visible') && reveal(i)}
              className="w-[82vw] shrink-0 md:w-[min(50vw,76svh)] short:w-[70svh]"
            >
              <img
                src={asset(p.image)}
                alt={`Screenshot of ${p.title}`}
                width={1600}
                height={1100}
                loading="lazy"
                decoding="async"
                className="aspect-[16/11] w-full rounded-[6px] object-cover shadow-[0_18px_40px_-18px_rgb(16_33_28/0.5)]"
              />
              <div className="mt-5 flex items-baseline short:mt-3 justify-between gap-5">
                <h3 className="display text-title">{p.title}</h3>
                <ProjectLink p={p} />
              </div>
              <p className="mt-1 text-small text-ink/75 short:hidden">
                {p.kind}. {p.tags}
              </p>
              <p className="mt-2 max-w-[56ch] text-body short:mt-1 short:text-small">{p.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
