import {useEffect, useState, type FormEvent} from 'react';
import {me, steps, type Need} from '../content';
import {go} from './Header';

const NEEDS: [Need, string][] = [
  ['A new website', 'A new website'],
  ['A fix for my website', 'A fix'],
  ['Changes to my website', 'Changes'],
  ['Something else', 'Something else'],
];

function useLocalTime() {
  const read = () => new Date().toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit', timeZone: me.timezone});
  const [t, setT] = useState(read);
  useEffect(() => {
    const id = window.setInterval(() => setT(read()), 10_000);
    return () => window.clearInterval(id);
  }, []);
  return t;
}

/** How it goes, then the form. The form drafts an email in the visitor's own mail app; nothing is stored. */
export function Contact() {
  const time = useLocalTime();
  const [status, setStatus] = useState<'idle' | 'invalid' | 'drafted'>('idle');

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      setStatus('invalid');
      form.reportValidity();
      return;
    }
    const d = new FormData(form);
    const get = (k: string) => String(d.get(k) ?? '').trim();
    const lines = [`Name: ${get('name')}`, `Email: ${get('email')}`, `I need: ${get('need')}`, get('site') && `Website: ${get('site')}`, '', get('details')];
    const body = lines.filter((l, i) => l || i === 4).join('\n');
    window.location.href = `mailto:${me.email}?subject=${encodeURIComponent(`${get('need')}: ${get('name')}`)}&body=${encodeURIComponent(body)}`;
    setStatus('drafted');
  };

  const label = 'mb-1.5 block text-small font-semibold';
  const field = 'w-full rounded-[6px] border border-ink/45 bg-white px-4 py-3 text-body text-ink outline-none placeholder:text-ink/55 focus:border-ink focus:ring-2 focus:ring-mat user-invalid:border-red-700';

  return (
    <>
      <section data-tone="paper" aria-labelledby="process-title" className="gutter relative bg-paper py-24 md:py-32">
        <h2 id="process-title" className="display max-w-[18ch] text-head">
          From first message to launch in four steps
        </h2>
        <ol className="mt-12 grid gap-x-8 gap-y-9 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-ink pt-4">
              <span className="display text-title tabular-nums">{i + 1}</span>
              <h3 className="mt-4 text-lead font-bold">{s.title}</h3>
              <p className="mt-1 max-w-[30ch] text-body text-ink/80">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="contact" data-tone="mat" aria-labelledby="contact-title" className="mat gutter relative pt-28 pb-10 text-paper md:pt-36">
        <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,34rem)] lg:gap-20">
          <div className="flex flex-col">
            <h2 id="contact-title" className="display text-hero">
              Let’s make it <span className="text-mark">happen.</span>
            </h2>
            <p className="mt-6 max-w-[30rem] text-lead text-paper/90">Send your site link or a short description. I’ll reply within 24 hours with a fixed quote.</p>
            <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-4 text-body font-semibold">
              <li className="w-full">
                <a className="link break-all" href={`mailto:${me.email}`}>
                  {me.email}
                </a>
              </li>
              {(
                [
                  ['WhatsApp', me.whatsapp],
                  ['GitHub', me.github],
                  ['LinkedIn', me.linkedin],
                ] as const
              ).map(([l, h]) => (
                <li key={l}>
                  <a className="link" href={h} target="_blank" rel="noreferrer">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-small text-paper/80">
              It’s <span className="tabular-nums">{time}</span> where I am, in India. I work remotely, worldwide.
            </p>
          </div>

          <form noValidate onSubmit={onSubmit} onInput={() => setStatus('idle')} aria-describedby="form-status" className="space-y-5 rounded-[10px] bg-paper p-5 text-ink shadow-[0_30px_60px_-20px_rgb(4_24_20/0.6)] sm:p-8">
            <fieldset>
              <legend className={label}>I need</legend>
              <div className="flex flex-wrap gap-2">
                {NEEDS.map(([value, text], i) => (
                  <label key={value} className="cursor-pointer">
                    <input type="radio" name="need" value={value} defaultChecked={i === 0} className="peer sr-only" />
                    <span className="block rounded-full border border-ink/45 px-4 py-2.5 text-small font-semibold transition-colors peer-checked:border-ink peer-checked:bg-mark peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 hover:border-ink">{text}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className={label}>Name</span>
                <input name="name" required autoComplete="name" className={field} />
              </label>
              <label className="block">
                <span className={label}>Email</span>
                <input name="email" type="email" required autoComplete="email" className={field} />
              </label>
            </div>
            <label className="block">
              <span className={label}>Website link (optional)</span>
              <input name="site" type="url" placeholder="https://" className={field} />
            </label>
            <label className="block">
              <span className={label}>Details</span>
              <textarea name="details" rows={4} required className={field} />
            </label>
            <button type="submit" className="btn w-full bg-ink text-paper hover:bg-mat">
              Write the email
            </button>
            <p id="form-status" role="status" className="min-h-[2.6em] text-small text-ink/80">
              {status === 'idle' && 'Opens your mail app with the message filled in, ready to send.'}
              {status === 'invalid' && 'Please add your name, a valid email and a few details. If you add a link, start it with https://.'}
              {status === 'drafted' && `Your mail app should be open with the message ready. If it isn’t, write to ${me.email}.`}
            </p>
          </form>
        </div>

        <footer className="mt-20 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-paper/25 pt-6 text-small text-paper/85">
          <span>
            © {new Date().getFullYear()} {me.name}, {me.role}
          </span>
          <a href="#top" onClick={(e) => go(e)} className="link">
            Back to top
          </a>
        </footer>
      </section>
    </>
  );
}
