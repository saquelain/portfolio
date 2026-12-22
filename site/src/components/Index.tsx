import {more, next} from '../content';
import {asset} from '../lib/asset';
import {ProjectLink} from './Reel';

/** Everything else, plus the one still being made. */
export function Index() {
  return (
    <section data-tone="paper" aria-labelledby="more-title" className="gutter relative bg-paper pt-16 pb-28 md:pt-20 md:pb-40">
      <h2 id="more-title" className="display text-title">
        And {more.length + 1} more
      </h2>
      <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {more.map((p) => (
          <li key={p.title}>
            <img src={asset(p.image)} alt={`Screenshot of ${p.title}`} width={800} height={550} loading="lazy" decoding="async" className="aspect-[16/11] w-full rounded-[4px] object-cover" />
            <div className="mt-4 flex items-baseline justify-between gap-4">
              <h3 className="text-body font-bold">{p.title}</h3>
              <ProjectLink p={p} className="text-small" />
            </div>
            <p className="mt-1 text-small text-ink/80">
              {p.kind}. {p.body}
            </p>
          </li>
        ))}
        <li>
          <div className="mat flex aspect-[16/11] items-end rounded-[4px] p-4 text-paper">
            <span className="rounded-full bg-mark px-3 py-1 text-small font-semibold text-ink">In the works</span>
          </div>
          <h3 className="mt-4 text-body font-bold">{next.title}</h3>
          <p className="mt-1 text-small text-ink/80">
            {next.body} {next.tags}.
          </p>
        </li>
      </ul>
    </section>
  );
}
