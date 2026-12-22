import {useEffect, useRef, type CSSProperties, type MouseEvent} from 'react';
import {services, type Need} from '../content';
import {scrollToHash} from '../lib/scroll';

/** Ticks the matching choice in the contact form, then goes there. */
const ask = (e: MouseEvent<HTMLAnchorElement>, need: Need) => {
  e.preventDefault();
  const radio = document.querySelector<HTMLInputElement>(`#contact input[name="need"][value="${need}"]`);
  if (radio) radio.checked = true;
  scrollToHash('#contact');
};

/** x, y, w, h, start transform, start opacity, highlighted */
type Block = [number, number, number, number, string?, number?, boolean?];

const DRAWINGS: Record<(typeof services)[number]['glyph'], Block[]> = {
  // Nothing there, then a page.
  build: [
    [16, 16, 208, 14, 'translateY(-24px)', 0],
    [16, 40, 120, 56, 'translateY(28px)', 0, true],
    [146, 40, 78, 56, 'translateY(28px)', 0],
    [16, 106, 62, 38, 'translateY(28px)', 0],
    [89, 106, 62, 38, 'translateY(28px)', 0],
    [162, 106, 62, 38, 'translateY(28px)', 0],
  ],
  // One block has come loose; it goes back.
  fix: [
    [16, 16, 208, 14],
    [16, 40, 78, 104],
    [104, 40, 120, 46, 'translate(18px, 26px) rotate(17deg)', 1, true],
    [104, 96, 55, 48],
    [169, 96, 55, 48],
  ],
  // The same blocks, in a better order.
  modify: [
    [16, 16, 208, 14],
    [16, 40, 208, 50, 'translate(0, 54px) scaleX(.5)', 1, true],
    [16, 100, 99, 44, 'translate(0, -60px)'],
    [125, 100, 99, 44, 'translate(0, -60px)'],
  ],
};

export function Services() {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }),
      {threshold: 0.6},
    );
    ref.current!.querySelectorAll('.glyph').forEach((g) => io.observe(g));
    return () => io.disconnect();
  }, []);

  return (
    <section id="services" data-tone="paper" aria-labelledby="services-title" className="gutter relative bg-paper py-24 md:py-36">
      <h2 id="services-title" className="display max-w-[16ch] text-head">
        Three ways I can help your website
      </h2>
      <ol ref={ref} className="mt-14 grid gap-16 md:mt-20 md:grid-cols-3 md:gap-0">
        {services.map((s) => (
          <li key={s.title} className="flex flex-col md:border-l md:border-ink/20 md:px-[2.2vw] md:first:border-0 md:first:pl-0 md:last:pr-0">
            <svg viewBox="0 0 240 160" aria-hidden="true" className="glyph w-full max-w-[19rem] overflow-visible">
              <rect x="0.75" y="0.75" width="238.5" height="158.5" rx="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
              {DRAWINGS[s.glyph].map(([x, y, w, h, from, o, on], i) => (
                <rect key={i} x={x} y={y} width={w} height={h} rx="2" fill={on ? 'var(--color-mark)' : 'var(--color-mat)'} style={{'--i': i, '--from': from ?? 'none', '--from-o': o ?? 1} as CSSProperties} />
              ))}
            </svg>
            <h3 className="display mt-9 text-head">{s.title}</h3>
            <p className="mt-3 text-lead font-semibold">{s.lead}</p>
            <p className="mt-3 max-w-[36ch] text-body text-ink/80">{s.body}</p>
            <ul className="mt-5 mb-8 space-y-1.5 text-body">
              {s.points.map((x) => (
                <li key={x} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[0.5em] size-2 shrink-0 bg-mat" />
                  {x}
                </li>
              ))}
            </ul>
            <a href="#contact" onClick={(e) => ask(e, s.need)} className="btn mt-auto self-start bg-ink text-paper hover:bg-mat">
              {s.cta}
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
