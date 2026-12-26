"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, Send, RotateCcw, ArrowUpRight, GraduationCap, ChevronDown, ArrowRight, ShieldCheck } from "lucide-react";
import { NEXT_FAQ, FAQ_SUGGESTED_IDS, FAQ_FALLBACK, FAQ_WHATSAPP_URL, FAQ_REGISTRATION_URL, findNextFaq } from "@/lib/next-academy/faq";

type Exchange = { id: number; question: string; answer: string; handoff: boolean; registration?: boolean };

const popularLabels: Record<(typeof FAQ_SUGGESTED_IDS)[number], string> = {
  schedule: "Jadwal kelas",
  fees: "Biaya pelatihan",
  beginner: "Untuk pemula?",
  location: "Lokasi & online",
  certificate: "Sertifikat",
  registration: "Cara daftar",
};

const whatsappClass = "inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-full bg-[#17643e] px-4 py-2.5 text-sm font-bold leading-snug text-white transition-colors hover:bg-[#104b2e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#17643e]";

export function NextAcademyFaqChat() {
  const [question, setQuestion] = useState("");
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const conversation = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const sequence = useRef(0);

  useEffect(() => {
    if (conversation.current) conversation.current.scrollTop = conversation.current.scrollHeight;
  }, [exchanges]);

  function ask(raw: string) {
    const text = raw.trim().slice(0, 300);
    if (!text) return;
    const result = findNextFaq(text);
    const id = ++sequence.current;
    setExchanges((previous) => [...previous.slice(-19), {
      id,
      question: text,
      answer: result?.answer ?? FAQ_FALLBACK,
      handoff: !result || Boolean(result.handoff),
      registration: result?.registration,
    }]);
    setQuestion("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(question);
  }

  return (
    <div className="grid items-start gap-7 lg:grid-cols-[0.78fr_1.22fr] lg:gap-14">
      <div className="min-w-0 lg:pt-6">
        <span className="fx-hex inline-flex w-14 items-center justify-center bg-[#E2C78E] text-[#0B1F3A] sm:w-16" aria-hidden="true"><MessageCircle className="h-7 w-7" /></span>
        <h2 id="next-faq-heading" className="fx-heading mt-4 max-w-[18ch]">Mau tahu lebih banyak tentang NeXT?</h2>
        <p className="mt-4 max-w-xl leading-relaxed text-[var(--text-secondary)]">Kami siap membantu Anda mengenal program, memilih kelas, mengetahui jadwal, dan mempersiapkan pendaftaran.</p>
        <div className="mt-6 flex items-start gap-3 border-t border-[var(--border-subtle)] pt-5">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#17643e]/12 text-[#17643e] dark:text-[#A7F3D0]"><MessageCircle className="h-5 w-5" aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="font-semibold text-[var(--text-primary)]">Ingin berdiskusi langsung?</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">Tim admisi RTI Institute siap membantu Anda melalui WhatsApp.</p>
            <a href={FAQ_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 max-w-full items-center gap-2 break-words rounded-full py-2 text-sm font-bold text-[#17643e] underline-offset-4 hover:underline dark:text-[#A7F3D0]">
              0878 8333 6017 <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="min-w-0 overflow-hidden rounded-[1.75rem] rounded-tr-[3.5rem] border border-[var(--border-subtle)] bg-[var(--card-bg)] shadow-[0_16px_36px_-24px_rgba(11,31,58,0.35)] sm:rounded-[2rem] sm:rounded-tr-[5rem]">
        <div className="rti-hex-grid relative flex items-center gap-3 px-4 py-5 text-white sm:gap-4 sm:px-6 sm:py-6">
          <span className="fx-hex flex w-12 shrink-0 items-center justify-center bg-[#E2C78E] text-[#0B1F3A] sm:w-14"><GraduationCap className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#E2C78E]">RTI Institute · NeXT Academy</p>
            <p className="mt-0.5 text-lg font-bold leading-tight sm:text-xl">Asisten NeXT Academy</p>
            <p className="mt-1 text-xs leading-snug text-slate-200">Informasi program otomatis · Tim admisi via WhatsApp</p>
          </div>
          <button type="button" aria-label="Mulai percakapan baru" title="Mulai percakapan baru" onClick={() => { setExchanges([]); setQuestion(""); input.current?.focus(); }} disabled={exchanges.length === 0} className="mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-white disabled:opacity-40 sm:mr-4"><RotateCcw className="h-5 w-5" aria-hidden="true" /></button>
        </div>

        <div ref={conversation} role="log" aria-label="Percakapan FAQ NeXT Academy" aria-live="polite" aria-relevant="additions" tabIndex={0} className="max-h-[min(28rem,50vh)] min-h-32 overflow-y-auto overscroll-contain bg-[var(--surface-muted)] px-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] sm:px-6 sm:py-6">
          <div className="flex items-start gap-2 sm:gap-3">
            <span aria-hidden="true" className="fx-hex mt-1 flex w-7 shrink-0 items-center justify-center bg-[#E2C78E] text-[#0B1F3A] sm:w-8"><GraduationCap className="h-4 w-4" /></span>
            <p className="max-w-[calc(100%-2.5rem)] rounded-[1.2rem] rounded-tl-sm bg-[var(--card-bg)] px-4 py-3 text-sm leading-relaxed text-[var(--text-primary)] shadow-sm sm:text-base">Selamat datang di NeXT Cybersecurity Academy! Ada yang bisa kami bantu terkait program atau pendaftaran Anda?</p>
          </div>
          {exchanges.map((entry) => (
            <div key={entry.id} className="mt-4 space-y-3">
              <p className="ml-auto max-w-[88%] whitespace-pre-wrap break-words rounded-[1.2rem] rounded-tr-sm bg-[#0B1F3A] px-4 py-3 text-sm leading-relaxed text-white sm:text-base"><span className="sr-only">Anda: </span>{entry.question}</p>
              <div className="flex items-start gap-2 sm:gap-3">
                <span aria-hidden="true" className="fx-hex mt-1 flex w-7 shrink-0 items-center justify-center bg-[#E2C78E] text-[#0B1F3A] sm:w-8"><GraduationCap className="h-4 w-4" /></span>
                <div className="min-w-0 max-w-[calc(100%-2.5rem)] break-words rounded-[1.2rem] rounded-tl-sm bg-[var(--card-bg)] px-4 py-3 text-sm leading-relaxed text-[var(--text-primary)] shadow-sm sm:text-base">
                  <p className="whitespace-pre-line"><span className="sr-only">Asisten: </span>{entry.answer}</p>
                  {entry.handoff && <a href={FAQ_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={`${whatsappClass} mt-3`}><MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" /> Diskusi dengan tim admisi <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" /></a>}
                  {entry.registration && <a href={FAQ_REGISTRATION_URL} target="_blank" rel="noopener noreferrer" className="mt-3 flex min-h-11 items-center gap-2 font-bold leading-snug text-[var(--text-primary)] underline underline-offset-4">Daftar sekarang melalui CAMSRTI <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" /></a>}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4 px-4 py-4 sm:px-6 sm:py-5">
          <div>
            <p className="text-xs font-bold text-[var(--text-secondary)]">Pertanyaan populer</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {FAQ_SUGGESTED_IDS.map((id) => {
                const entry = NEXT_FAQ.find((item) => item.id === id);
                if (!entry) return null;
                return <button type="button" key={id} aria-label={entry.question} onClick={() => ask(entry.question)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--paper)] px-3 py-2 text-left text-sm font-semibold leading-tight text-[var(--text-primary)] transition-colors hover:border-[var(--gold)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-offset-2">{popularLabels[id]} <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--gold-ink)]" aria-hidden="true" /></button>;
              })}
            </div>
          </div>
          <form onSubmit={submit} className="flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-muted)] p-1.5 focus-within:outline-2 focus-within:outline-[#A8843E] sm:gap-2">
            <label htmlFor="next-faq-question" className="sr-only">Tulis pertanyaan tentang NeXT Academy</label>
            <input ref={input} id="next-faq-question" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={300} autoComplete="off" placeholder="Tulis pertanyaan Anda…" className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none" />
            <button type="submit" disabled={!question.trim()} aria-label="Kirim pertanyaan" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] text-white transition-colors hover:bg-[#1B4B8A] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40 dark:bg-[#D4B474] dark:text-[#071528]"><Send className="h-5 w-5" aria-hidden="true" /></button>
          </form>

          <details className="group border-t border-[var(--border-subtle)] pt-3">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-2 font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 [&::-webkit-details-marker]:hidden">Lihat semua topik FAQ <ChevronDown className="h-5 w-5 shrink-0 text-[var(--gold-ink)] transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
            <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto overscroll-contain px-1">
              {NEXT_FAQ.map((entry) => (
                <li key={entry.id}><button type="button" onClick={(event) => { ask(entry.question); event.currentTarget.closest("details")?.removeAttribute("open"); conversation.current?.focus(); }} className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-offset-2">{entry.question}<ArrowRight className="h-4 w-4 shrink-0 text-[var(--gold-ink)]" aria-hidden="true" /></button></li>
              ))}
            </ul>
          </details>
          <p className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-ink)]" aria-hidden="true" /> Percakapan ini diproses di perangkat Anda dan tidak disimpan oleh fitur FAQ. Hindari memasukkan data pribadi. Anda dapat memilih untuk melanjutkan ke WhatsApp dan mengirim pertanyaan langsung.</p>
        </div>
      </div>
    </div>
  );
}
