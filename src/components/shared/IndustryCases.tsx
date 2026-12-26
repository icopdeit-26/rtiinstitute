import Link from "next/link";
import { INDUSTRY_CASES_PATH, type IndustryCase } from "@/data/industry-cases";

/** Ringkasan kasus industri di halaman program. Uraian dan sumbernya ada di halaman studi kasus. */
export function IndustryCases({ items }: { items: IndustryCase[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="kasus-industri" className="rti-card p-6">
      <h2 id="kasus-industri" className="font-sans text-lg font-extrabold text-[var(--text-primary)]">Kasus Industri Terkait</h2>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">
        Kejadian nyata dari sumber publik sebagai bahan diskusi. Bukan pekerjaan atau klien RTI Institute.
      </p>
      <ul className="mt-4">
        {items.map((item) => (
          <li key={item.slug} className="border-t border-[var(--border-subtle)] py-3 last:pb-0">
            <Link
              href={`${INDUSTRY_CASES_PATH}#${item.slug}`}
              className="inline-flex min-h-6 items-center font-sans text-sm font-bold text-[var(--royal)] underline-offset-4 hover:underline"
            >
              {item.title}
            </Link>
            <p className="mt-0.5 text-sm leading-relaxed text-[var(--text-secondary)]">{item.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
