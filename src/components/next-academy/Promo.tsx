import Image from "next/image";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { PillLink } from "@/components/home/FluidHome";

export function NextAcademyPromo() {
  return (
    <section aria-labelledby="next-academy-promo" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="overflow-hidden rti-hex-grid rounded-[2rem] rounded-tr-[5rem] text-white md:grid md:grid-cols-[1.3fr_1fr] lg:rounded-[3rem] lg:rounded-tr-[8rem]">
        <div className="p-7 sm:p-10 lg:p-14">
          <p className="text-xs font-bold uppercase tracking-widest text-[#E2C78E]">RTI Institute × UAD TC · Yogyakarta</p>
          <h2 id="next-academy-promo" className="mt-4 font-editorial text-3xl font-semibold leading-tight sm:text-4xl">Karier siber Anda dimulai di NeXT Academy.</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-slate-200">Program Basic 1: Dasar Keamanan Siber. Bangun fondasi kompetensi untuk menghadapi tantangan keamanan digital.</p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-200">
            <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[#E2C78E]" aria-hidden="true" /> Rencana kelas Februari 2027</span>
            <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-[#E2C78E]" aria-hidden="true" /> Jogja · Hybrid</span>
          </div>
          <p className="mt-4 font-semibold text-[#E2C78E]">Pendaftaran dibuka sekarang · Kuota terbatas</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <PillLink href="/next-academy" tone="gold">Lihat program <ArrowRight className="h-4 w-4" aria-hidden="true" /></PillLink>
            <PillLink href="https://cams.rtiinstitute.id/next-academy/register" tone="outlineLight" external>Daftar sekarang</PillLink>
          </div>
        </div>
        <div className="relative min-h-56 md:min-h-full">
          <Image src="/brand/cat-cyber-digital.jpg" alt="Ilustrasi lingkungan kerja keamanan digital" fill sizes="(min-width: 768px) 42vw, 92vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}

