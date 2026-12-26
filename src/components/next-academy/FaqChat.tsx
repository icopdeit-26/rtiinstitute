"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, Send, RotateCcw, ArrowUpRight, GraduationCap } from "lucide-react";
import { NEXT_FAQ, FAQ_SUGGESTED_IDS, FAQ_FALLBACK, FAQ_WHATSAPP_URL, FAQ_REGISTRATION_URL, findNextFaq } from "@/lib/next-academy/faq";

type Exchange = { question: string; answer: string; handoff: boolean; registration?: boolean };

export function NextAcademyFaqChat() {
  const [question, setQuestion] = useState("");
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const conversation = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (conversation.current) conversation.current.scrollTop = conversation.current.scrollHeight;
  }, [exchanges]);

  function ask(raw: string) {
    const text = raw.trim().slice(0, 300);
    if (!text) return;
    const result = findNextFaq(text);
    setExchanges((previous) => [...previous.slice(-19), {
      question: text,
      answer: result?.answer ?? FAQ_FALLBACK,
      handoff: !result || Boolean(result.handoff),
      registration: result?.registration,
    }]);
    setQuestion("");
    input.current?.focus();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(question);
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
      <div>
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-ink)]"><MessageCircle className="h-5 w-5" aria-hidden="true" /> Konsultasi program</p>
        <h2 id="next-faq-heading" className="fx-heading mt-3">Mau tahu lebih banyak tentang NeXT?</h2>
        <p className="mt-4 max-w-xl leading-relaxed text-[var(--text-secondary)]">Tanyakan apa saja tentang program, biaya, jadwal, persyaratan, dan pendaftaran. Asisten FAQ akan membantu berdasarkan informasi yang tersedia. Jika belum ada jawaban yang pasti, tim RTI siap membantu secara langsung.</p>
        <a href={FAQ_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#17643e] px-5 py-3 text-sm font-semibold text-white hover:bg-[#104b2e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#17643e]">
          <MessageCircle className="h-5 w-5" aria-hidden="true" /> WhatsApp admin · 0878 8333 6017 <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
        <details className="mt-7 border-t border-[var(--border-subtle)] pt-4">
          <summary className="cursor-pointer font-semibold text-[var(--text-primary)]">Lihat semua topik FAQ</summary>
          <ul className="mt-4 space-y-2">
            {NEXT_FAQ.map((entry) => (
              <li key={entry.id}><button type="button" onClick={() => ask(entry.question)} className="min-h-11 w-full rounded-xl px-3 py-2 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-offset-2">{entry.question}</button></li>
            ))}
          </ul>
        </details>
      </div>
      <div className="overflow-hidden rounded-[1.75rem] border border-[var(--border-subtle)] bg-[var(--card-bg)] shadow-sm sm:rounded-[2rem]">
        <div className="flex items-center gap-3 bg-[#0B1F3A] px-4 py-4 text-white sm:px-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E2C78E] text-[#0B1F3A]"><GraduationCap className="h-6 w-6" aria-hidden="true" /></span>
          <div className="min-w-0 flex-1"><p className="font-semibold">Asisten NeXT Academy</p><p className="text-xs text-slate-200">Chat FAQ otomatis · Bahasa Indonesia</p></div>
          <button type="button" aria-label="Mulai percakapan baru" title="Mulai percakapan baru" onClick={() => { setExchanges([]); setQuestion(""); input.current?.focus(); }} disabled={exchanges.length === 0} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/15 focus-visible:outline-2 disabled:opacity-40"><RotateCcw className="h-5 w-5" aria-hidden="true" /></button>
        </div>
        <div ref={conversation} role="log" aria-label="Percakapan FAQ NeXT Academy" aria-live="polite" aria-relevant="additions" tabIndex={0} className="max-h-[min(25rem,55vh)] min-h-44 overflow-y-auto overscroll-contain bg-[var(--surface-muted)] p-4 focus-visible:outline-2 focus-visible:outline-offset-[-2px] sm:p-6">
          <p className="max-w-[92%] rounded-2xl rounded-tl-sm bg-[var(--card-bg)] px-4 py-3 text-sm leading-relaxed text-[var(--text-primary)] shadow-sm">Halo Kak! 👋 Selamat datang di NeXT Cybersecurity Academy. Apa yang ingin Kakak ketahui hari ini?</p>
          {exchanges.map((entry, index) => (
            <div key={index} className="mt-4 space-y-3">
              <p className="ml-auto max-w-[92%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-[#0B1F3A] px-4 py-3 text-sm leading-relaxed text-white"><span className="sr-only">Anda: </span>{entry.question}</p>
              <div className="max-w-[92%] break-words rounded-2xl rounded-tl-sm bg-[var(--card-bg)] px-4 py-3 text-sm leading-relaxed text-[var(--text-primary)] shadow-sm">
                <p><span className="sr-only">Asisten: </span>{entry.answer}</p>
                {entry.handoff && <a href={FAQ_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#17643e] px-4 py-2 font-semibold text-white hover:bg-[#104b2e] focus-visible:outline-2 focus-visible:outline-offset-2"><MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" /> Hubungi admin RTI <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" /></a>}
                {entry.registration && <a href={FAQ_REGISTRATION_URL} target="_blank" rel="noopener noreferrer" className="mt-3 block min-h-11 font-semibold text-[var(--text-primary)] underline underline-offset-4">Daftar minat melalui CAMSRTI</a>}
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-3 p-4 sm:p-6">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">Pertanyaan populer</p>
          <div className="flex flex-wrap gap-2">
            {NEXT_FAQ.filter((entry) => FAQ_SUGGESTED_IDS.some((id) => id === entry.id)).map((entry) => (
              <button type="button" key={entry.id} onClick={() => ask(entry.question)} className="min-h-10 rounded-full border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-offset-2">{entry.question}</button>
            ))}
          </div>
          <form onSubmit={submit} className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-1.5 focus-within:outline-2">
            <label htmlFor="next-faq-question" className="sr-only">Tulis pertanyaan tentang NeXT Academy</label>
            <input ref={input} id="next-faq-question" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={300} autoComplete="off" placeholder="Tulis pertanyaan Kakak…" className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base text-[var(--text-primary)] outline-none" />
            <button type="submit" disabled={!question.trim()} aria-label="Kirim pertanyaan" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] text-white hover:bg-[#1A3759] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40"><Send className="h-5 w-5" aria-hidden="true" /></button>
          </form>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">Percakapan FAQ diproses di perangkat Kakak, tanpa penyimpanan riwayat oleh fitur ini. Jangan masukkan data pribadi. WhatsApp dibuka hanya jika Kakak memilih menghubungi admin; tulis pertanyaan di sana sebelum mengirim.</p>
        </div>
      </div>
    </div>
  );
}
