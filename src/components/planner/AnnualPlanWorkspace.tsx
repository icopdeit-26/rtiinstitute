"use client";

import { useState } from "react";
import type { PlannerProgramInput } from "@/lib/planner/recommendations";
import { annualPlanRows, annualBudget, csvCell, escapeHtml } from "@/lib/planner/annual-plan";
import { dispatchAnalyticsEvent } from "@/lib/analytics/events";

const money = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function AnnualPlanWorkspace({ programs, year, startMonth, onYear, onMonth, participants, deliveryMode, institutionType, headcount, onUseBudget }: {
  programs: PlannerProgramInput[]; year: number; startMonth: number; onYear: (n: number) => void; onMonth: (n: number) => void; participants: number; deliveryMode: string; institutionType: string; headcount: number; onUseBudget: (v: string) => void;
}) {
  const [costA, setCostA] = useState("");
  const [costB, setCostB] = useState("");
  const [extra, setExtra] = useState("");
  const [institution, setInstitution] = useState("");
  const [preview, setPreview] = useState(false);
  const rows = annualPlanRows(programs, year, startMonth, participants, deliveryMode);
  const a = annualBudget(rows, Number(costA), Number(extra), deliveryMode);
  const b = annualBudget(rows, Number(costB), Number(extra), deliveryMode);
  const valid = (s: string) => s.trim() !== "" && Number.isFinite(Number(s)) && Number(s) > 0 && Number(s) <= 1e12;
  const extraValid = extra === "" || (Number.isFinite(Number(extra)) && Number(extra) >= 0 && Number(extra) <= 1e12);
  const ready = rows.length > 0 && valid(costA) && extraValid;
  const compare = ready && valid(costB);
  const costLabel = deliveryMode === "PUBLIC" ? "per peserta / program" : "per batch / program";
  const exportPlan = () => {
    const data = [["Kode","Program","Academy","Periode","Durasi hari","Peserta per program","Batch","Anggaran A (Rp)"], ...a.lines.map(r => [r.code,r.title,r.academy,r.period,r.days,r.participants,r.batches,ready ? r.cost : "Belum diisi"])];
    download("RTI-rencana-pelatihan.csv", "\uFEFF" + data.map(row => row.map(csvCell).join(",")).join("\r\n"), "text/csv;charset=utf-8");
    dispatchAnalyticsEvent("plan_exported", { program_count: rows.length });
  };
  const exportProposal = () => {
    const e = escapeHtml;
    const body = rows.map(r => "<h3>"+e(r.title)+"</h3><p>"+e(r.code)+" · "+e(r.period)+" · "+r.days+" hari · "+r.participants+" peserta · "+r.batches+" batch</p><ul>"+r.objectives.map(o=>"<li>"+e(o)+"</li>").join("")+"</ul>").join("");
    const html = '<!doctype html><html lang="id"><meta charset="utf-8"><title>Draft proposal RTI Institute</title><style>body{font:16px/1.6 system-ui;max-width:800px;margin:40px auto;padding:24px;color:#211537}h1{border-bottom:3px solid #D4A34F}h3{break-after:avoid}@media print{body{margin:0;padding:0}}</style><h1>RTI Institute — Draft Proposal Pelatihan</h1><p><strong>INDIKATIF · BELUM MERUPAKAN PENAWARAN RESMI</strong></p><p>Institusi: '+e(institution.trim() || institutionType)+' | Tahun: '+year+'</p><h2>Ringkasan dan ruang lingkup</h2><p>Rencana pengembangan kompetensi berdasarkan program katalog yang dipilih. Format: '+e(deliveryMode)+'. Jadwal berikut merupakan rancangan, bukan reservasi.</p>'+body+'<h2>Metode dan keluaran</h2><p>Pelaksanaan sesuai format terpilih; kurikulum, trainer, workbook, asesmen, evaluasi, dan pendampingan dikonfirmasi dalam proposal resmi.</p><h2>Asumsi investasi</h2><p>'+(ready ? e(money(a.total))+' berdasarkan biaya masukan pengguna; '+e(money(Number(costA)))+' '+e(costLabel)+', tambahan '+e(money(Number(extra)))+' per batch.' : 'Belum dihitung; menunggu penawaran resmi.')+'</p><p>Belum termasuk komponen yang tidak dimasukkan pengguna, pajak dan biaya lain yang belum disepakati. Tidak ada komitmen harga, jadwal, atau kontrak.</p><p>Ajukan konsultasi atau RFQ melalui https://rtiinstitute.id/.</p><p>Cetak dokumen melalui browser untuk menyimpan PDF.</p></html>';
    download("RTI-draft-proposal.html", html, "text/html;charset=utf-8");
    dispatchAnalyticsEvent("proposal_generated", { program_count: rows.length, budget_available: ready });
  };
  if (!rows.length) return <p className="text-sm">Pilih program katalog untuk menyusun kalender dan draft proposal. Topik custom tetap dapat diajukan melalui RFQ.</p>;
  return <section className="rti-card space-y-5 p-4 sm:p-6">
    <div><h2 className="text-xl font-bold">Rencana Tahunan, Anggaran &amp; Draft Proposal</h2><p className="mt-1 text-sm text-[var(--text-secondary)]">Simulasi kalender berdasarkan urutan program terpilih. Ubah periode dan asumsi biaya; tidak perlu mengisi kontak untuk menggunakan alat ini.</p></div>
    <div className="grid gap-3 sm:grid-cols-2"><label className="grid gap-1 text-sm">Tahun<input className="rti-input" type="number" min={2026} max={2100} value={year} onChange={e=>onYear(Math.min(2100,Math.max(2026,Number(e.target.value)||2027)))} /></label><label className="grid gap-1 text-sm">Mulai bulan<select className="rti-input" value={startMonth} onChange={e=>onMonth(Number(e.target.value))}>{Array.from({length:12},(_,i)=><option key={i} value={i+1}>{new Intl.DateTimeFormat("id-ID",{month:"long",timeZone:"UTC"}).format(new Date(Date.UTC(2027,i,1)))}</option>)}</select></label></div>
    <div role="region" aria-label="Tabel, geser untuk melihat seluruh kolom" tabIndex={0} className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="p-2">Periode</th><th className="p-2">Program</th><th className="p-2">Batch</th><th className="p-2">Anggaran A</th></tr></thead><tbody>{a.lines.map(r=><tr key={r.code} className="border-b"><td className="p-2">{r.period}</td><td className="p-2">{r.title}</td><td className="p-2">{r.batches}</td><td className="p-2">{ready ? money(r.cost) : "—"}</td></tr>)}</tbody></table></div>
    <p className="text-sm">{a.seats} kursi-partisipasi (bukan peserta unik) · {a.classDays} hari-kelas. {headcount>0 ? "Target peserta per program: "+Math.round(participants/headcount*100)+"% dari jumlah pegawai yang diinput." : ""}</p>
    <div className="grid gap-3 sm:grid-cols-3">{([{label:"Biaya A (Rp) "+costLabel,value:costA,set:setCostA},{label:"Biaya B (Rp) "+costLabel,value:costB,set:setCostB},{label:"Tambahan (Rp) per batch",value:extra,set:setExtra}]).map(item=><label key={item.label} className="grid gap-1 text-sm">{item.label}<input className="rti-input" type="number" min={0} max={1e12} step={1000} value={item.value} onChange={e=>item.set(e.target.value)} placeholder="Asumsi sendiri" /></label>)}</div>
    <p className="text-xs text-[var(--text-secondary)]">Biaya adalah asumsi pengguna, bukan tarif RTI. Pajak dan biaya yang tidak diinput belum diperhitungkan. Topik custom tidak termasuk simulasi.</p>
    {ready && <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-lg border p-3"><p>Investasi A</p><strong className="text-xl">{money(a.total)}</strong><p className="text-xs">{money(a.perSeat)} / kursi · {money(a.perDay)} / hari-kelas</p></div>{compare && <div className="rounded-lg border p-3"><p>Investasi B</p><strong className="text-xl">{money(b.total)}</strong><p className="text-xs">Selisih B − A: {money(b.total-a.total)}</p></div>}<div className="sm:col-span-2 grid grid-cols-2 gap-2 sm:grid-cols-4">{a.quarters.map((v,i)=><div key={i} className="rounded-lg border p-2 text-sm">Q{i+1}<br/><strong>{money(v)}</strong></div>)}</div></div>}
    <div className="flex flex-wrap gap-2"><button type="button" className="rti-input font-semibold" onClick={exportPlan}>Ekspor CSV (Excel)</button><button type="button" disabled={!ready} className="rti-input font-semibold disabled:opacity-50" onClick={()=>{onUseBudget(money(a.total));dispatchAnalyticsEvent("calculator_completed",{program_count:rows.length});}}>Gunakan anggaran A di RFQ</button><button type="button" className="rti-input font-semibold" onClick={()=>setPreview(v=>!v)}>{preview?"Tutup":"Lihat"} draft proposal</button></div>
    {preview && <div className="rounded-lg border p-4 space-y-3"><p className="font-bold">DRAFT · BUKAN PENAWARAN RESMI</p><label className="grid gap-1 text-sm">Nama institusi (opsional, hanya dalam draft lokal)<input className="rti-input" maxLength={180} value={institution} onChange={e=>setInstitution(e.target.value)} /></label><p>{institution.trim() || institutionType} · {year} · {deliveryMode} · {rows.length} program</p><p>{ready ? money(a.total) : "Harga belum ditentukan"}</p><button type="button" className="rti-input font-semibold" onClick={exportProposal}>Unduh draft proposal (HTML siap cetak PDF)</button></div>}
  </section>;
}
