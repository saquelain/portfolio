import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {me, nav} from '../content';
import {onFrame, scrollToHash} from '../lib/scroll';

export function go(e: MouseEvent<HTMLAnchorElement>, then?: () => void) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  then?.();
  scrollToHash(hash);
}

/** Takes the colour of whichever section is under it (`data-tone`). */
export function Header() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(
    () =>
      onFrame(() => {
        const el = ref.current;
        if (!el) return;
        let tone = 'mat';
        document.querySelectorAll<HTMLElement>('[data-tone]').forEach((s) => {
          if (s.getBoundingClientRect().top <= 40) tone = s.dataset.tone!;
        });
        if (window.scrollY < 8) tone = 'clear';
        if (el.dataset.on !== tone) el.dataset.on = tone;
      }),
    [],
  );

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return (
    <>
      <header
        ref={ref}
        data-on="clear"
        className="fixed inset-x-0 top-0 z-50 text-paper transition-colors duration-300 data-[on=deep]:bg-mat-deep data-[on=mat]:bg-mat data-[on=paper]:bg-paper data-[on=paper]:text-ink"
      >
        <div className="gutter flex h-16 items-center justify-between gap-6">
          <a href="#top" onClick={(e) => go(e, () => setOpen(false))} className="display text-[1.25rem] tracking-[-0.01em] whitespace-nowrap">
            {me.name}
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-8 text-small font-medium md:flex">
            {nav.map((n) => (
              <a key={n.href} href={n.href} onClick={(e) => go(e)} className="underline-offset-8 hover:underline">
                {n.label}
              </a>
            ))}
            <a href="#contact" onClick={(e) => go(e)} className="rounded-full bg-mark px-4 py-2 font-semibold text-ink transition-colors hover:bg-white">
              Start a project
            </a>
          </nav>
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="menu" className="-mr-2 min-h-11 px-2 font-semibold md:hidden">
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </header>
      <div
        id="menu"
        inert={!open}
        className={`gutter fixed inset-0 z-40 flex flex-col justify-center gap-5 bg-mat-deep text-paper transition-opacity duration-300 md:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        {[...nav, {label: 'Contact', href: '#contact'}].map((n) => (
          <a key={n.href} href={n.href} onClick={(e) => go(e, () => setOpen(false))} className="display text-[3rem] leading-none tracking-[-0.03em]">
            {n.label}
          </a>
        ))}
      </div>
    </>
  );
}
