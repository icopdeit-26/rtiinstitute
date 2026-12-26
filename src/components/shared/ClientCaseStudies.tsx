import type { CaseStudy } from "@/data/case-studies";

export function ClientCaseStudies({ items }: { items: CaseStudy[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="studi-kasus-klien" className="rti-card p-6">
      <h2 id="studi-kasus-klien" className="font-sans text-lg font-extrabold text-[var(--text-primary)]">Studi Kasus Klien</h2>
      <div className="mt-4 space-y-5">
        {items.map((item) => (
          <article key={item.slug} id={item.slug} className="border-t border-[var(--border-subtle)] pt-4 first:border-t-0 first:pt-0">
            <h3 className="font-sans text-sm font-bold text-[var(--text-primary)]">{item.title}</h3>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {item.client} · {item.period}{item.anonymous && " · Nama klien disamarkan"}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{item.situation}</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{item.work}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--text-primary)]">
              {item.results.map((result) => <li key={result}>{result}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
