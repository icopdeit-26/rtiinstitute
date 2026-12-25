import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardList, Compass, MessageCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
      <span className="inline-flex items-center rounded-full border border-[#A8843E]/40 bg-[#A8843E]/10 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-widest text-[#7E5F22] dark:text-[#E2C78E]">
        404 · Halaman Tidak Ditemukan
      </span>
      <h1 className="mt-4 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
        Program atau Halaman yang Anda Cari Tidak Tersedia
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
        Tautan mungkin telah diperbarui pada Katalog Pelatihan Perbankan 2027. Jelajahi katalog program
        kami atau sampaikan tema pelatihan khusus yang dibutuhkan institusi Anda.
      </p>

      <div className="mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
        <Link
          href="/program"
          className="rti-card rti-card-hover flex items-center justify-between gap-3 p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 shrink-0 text-[#1B4B8A]" />
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">Katalog program</p>
              <p className="text-xs text-[var(--text-secondary)]">Cari berdasarkan Academy &amp; OJK</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>

        <Link
          href="/flagship"
          className="rti-card rti-card-hover flex items-center justify-between gap-3 p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <Compass className="h-5 w-5 shrink-0 text-[#A8843E]" />
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">15 Program Flagship</p>
              <p className="text-xs text-[var(--text-secondary)]">Learning journey 4 tahap</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>

        <Link
          href="/request-tema"
          className="rti-card rti-card-hover flex items-center justify-between gap-3 p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <ClipboardList className="h-5 w-5 shrink-0 text-[#0F766E]" />
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">Request Tema Kustom</p>
              <p className="text-xs text-[var(--text-secondary)]">Draft silabus dalam &lt; 24 jam</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>

        <Link
          href="/kontak"
          className="rti-card rti-card-hover flex items-center justify-between gap-3 p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <MessageCircle className="h-5 w-5 shrink-0 text-[#0B1F3A] dark:text-[#E2C78E]" />
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">Konsultasi Tim RTI</p>
              <p className="text-xs text-[var(--text-secondary)]">Hubungi WhatsApp &amp; Advisory Desk</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>
      </div>

      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-[#0B1F3A] px-6 text-sm font-bold text-white transition hover:bg-[#1B4B8A] dark:bg-[#D4B474] dark:text-[#071528]"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
