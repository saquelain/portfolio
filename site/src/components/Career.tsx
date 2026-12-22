import {useEffect, useMemo, useRef, useState} from 'react';
import {facts, jobs, skills} from '../content';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * Four years of work as one line, drawn as you scroll. Left to right is real
 * time: every tick on the ruler is a month, so a longer job is a longer
 * stretch. Each job gets the same amount of scroll, so all are readable.
 */

const SECTION_VH = 460;
const WINDOW = [0.04, 0.95] as const;
const W = 1200;
const PAD = 24;
const RULER = 268;
const LEVELS = [196, 104, 178, 86, 160, 96];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function Career() {
  const rootRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const legRefs = useRef<SVGPathElement[]>([]);
  const riderRef = useRef<SVGGElement>(null);
  const dateRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  const {origin, total, stops, legs} = useMemo(() => {
    const [y0, m0] = jobs[0].start;
    const origin = y0 * 12 + (m0 - 1);
    const now = new Date();
    const [y1, m1] = jobs[jobs.length - 1].start;
    const total = Math.max(now.getFullYear() * 12 + now.getMonth() + 1, y1 * 12 + m1) - origin;
    const x = (m: number) => PAD + (m / total) * (W - PAD * 2);
    const stops = [...jobs.map((j) => j.start[0] * 12 + j.start[1] - 1 - origin), total].map((m, i) => ({m, x: x(m), y: LEVELS[i % LEVELS.length]}));
    const legs = jobs.map((_, i) => {
      const a = stops[i];
      const b = stops[i + 1];
      const c = (a.x + b.x) / 2;
      return `M${a.x} ${a.y} C ${c} ${a.y}, ${c} ${b.y}, ${b.x} ${b.y}`;
    });
    return {origin, total, stops, legs};
  }, []);

  useEffect(() => {
    let current = 0;
    return onFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;

      const u = range(p, ...WINDOW) * legs.length;
      const s = clamp(Math.floor(u), 0, legs.length - 1);
      if (s !== current) {
        current = s;
        setActive(s);
      }
      let px = 0;
      legRefs.current.forEach((path, i) => {
        const k = clamp((u - i) * 1.25); // done a little early, so the job can be read
        path.style.strokeDashoffset = String(1 - k);
        if (i === s) {
          const pt = path.getPointAtLength(path.getTotalLength() * k);
          px = pt.x;
          riderRef.current!.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        }
      });

      // The date is read off the ruler under the marker.
      const month = origin + Math.min(stops[s + 1].m - 1, Math.floor(((px - PAD) / (W - PAD * 2)) * total + 0.01));
      dateRef.current!.textContent = `${MONTHS[month % 12]} ${Math.floor(month / 12)}`;

      // On narrow screens the line is wider than the screen: follow the marker.
      const box = boxRef.current!.clientWidth;
      const svg = svgRef.current!;
      const sw = svg.clientWidth;
      svg.style.transform = `translate3d(${clamp(box / 2 - (px / W) * sw, Math.min(0, box - sw), 0)}px, 0, 0)`;
    });
  }, [legs, stops, origin, total]);

  const job = jobs[active];

  return (
    <>
      <section ref={rootRef} id="experience" data-tone="mat" aria-labelledby="career-title" className="mat relative text-paper" style={{height: `${SECTION_VH}svh`}}>
        <div className="gutter mat sticky top-0 flex h-screen-s flex-col overflow-clip pt-20 pb-4 md:pt-24 md:pb-8 short:pt-18">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
            <h2 id="career-title" className="display text-head">
              Where I’ve worked
            </h2>
            <span ref={dateRef} aria-hidden="true" className="display text-head text-mark tabular-nums">
              Apr 2022
            </span>
          </div>

          <div ref={boxRef} aria-hidden="true" className="my-auto py-1 short:my-0 short:h-0 short:overflow-hidden short:py-0">
            <svg ref={svgRef} viewBox={`0 54 ${W} 250`} className="block h-auto w-full min-w-[48rem] overflow-visible">
              {Array.from({length: total + 1}, (_, m) => {
                const jan = (origin + m) % 12 === 0;
                const x = PAD + (m / total) * (W - PAD * 2);
                return (
                  <g key={m} stroke="var(--color-paper)" strokeOpacity={jan ? 0.9 : 0.4}>
                    <line x1={x} x2={x} y1={RULER} y2={RULER + (jan ? 18 : 8)} />
                    {jan && (
                      <text x={x + 6} y={RULER + 32} stroke="none" fill="var(--color-paper)" className="text-[21px] font-semibold md:text-[15px]">
                        {(origin + m) / 12}
                      </text>
                    )}
                  </g>
                );
              })}
              {legs.map((d, i) => (
                <path key={`g${i}`} d={d} fill="none" stroke="var(--color-paper)" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />
              ))}
              {legs.map((d, i) => (
                <path
                  key={i}
                  ref={(el) => {
                    if (el) legRefs.current[i] = el;
                  }}
                  d={d}
                  pathLength={1}
                  fill="none"
                  stroke="var(--color-mark)"
                  strokeWidth="5"
                  strokeDasharray="1 1"
                  strokeDashoffset="1"
                />
              ))}
              {jobs.map((j, i) => (
                <g key={j.short}>
                  <line x1={stops[i].x} x2={stops[i].x} y1={stops[i].y + (stops[i + 1].y < stops[i].y ? 40 : 0)} y2={RULER} stroke="var(--color-paper)" strokeOpacity="0.25" />
                  <circle cx={stops[i].x} cy={stops[i].y} r="5" fill={i <= active ? 'var(--color-mark)' : 'var(--color-paper)'} />
                  <text x={stops[i].x - 4} y={stops[i].y + (stops[i + 1].y < stops[i].y ? 32 : -18)} fill={i === active ? 'var(--color-mark)' : 'var(--color-paper)'} className="text-[24px] font-bold md:text-[18px]">
                    {j.short}
                  </text>
                </g>
              ))}
              <g ref={riderRef}>
                <circle r="10" fill="var(--color-mat)" stroke="var(--color-mark)" strokeWidth="4" />
              </g>
            </svg>
          </div>

          <div key={active} className="job grid min-h-[17rem] animate-[job-in_0.5s_var(--ease-out-house)] content-start gap-x-10 gap-y-3 border-t border-paper/30 pt-5 md:min-h-[10.5rem] short:mt-4 short:grid-cols-[5fr_7fr] md:grid-cols-[5fr_7fr]">
            <div>
              <h3 className="display text-title">{job.company}</h3>
              <p className="mt-1 text-body">{job.role}</p>
              <p className="text-small text-paper/80">
                {job.period}
                {job.place && `, ${job.place}`}
              </p>
            </div>
            <ul className="space-y-1.5 text-small lg:text-body short:text-small">
              {job.points.map((x) => (
                <li key={x} className="max-w-[72ch]">
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section data-tone="deep" aria-label="Results, education and skills" className="gutter relative bg-mat-deep py-20 text-paper md:py-28">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.value} className="flex flex-col-reverse justify-end">
              <dt className="mt-2 max-w-[22ch] text-small text-paper/85">{f.label}</dt>
              <dd className="display text-head">{f.value}</dd>
            </div>
          ))}
        </dl>
        <dl className="mt-16 grid gap-x-6 gap-y-8 border-t border-paper/25 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {skills.map((s) => (
            <div key={s.group}>
              <dt className="text-body font-bold">{s.group}</dt>
              <dd className="mt-1.5 max-w-[32ch] text-body text-paper/85">{s.list}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
