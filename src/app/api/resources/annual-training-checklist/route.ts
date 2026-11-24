import { ANNUAL_TRAINING_MATRIX } from "@/lib/catalog/mandatory-training";

function csvCell(value: string) {
  const safe = /^[\s]*[=+\-@\t\r]/.test(value) ? "'" + value : value;
  return '"' + safe.replace(/"/g, '""') + '"';
}

export function GET() {
  const rows = [
    ["Kategori", "Regulator", "Topik", "Cakupan (validasi Compliance)", "Referensi", "Tautan sumber", "Kode program RTI", "PIC", "Target peserta", "Jadwal", "Status", "Bukti pelaksanaan"],
    ...ANNUAL_TRAINING_MATRIX.map((row) => [
      row.obligationClass, row.regulator, row.topic, row.scope,
      row.references.map((ref) => ref.label).join("; "),
      row.references.map((ref) => ref.url).join("; "),
      row.programCodes.join("; "), "", "", "", "", "",
    ]),
  ];
  const csv = "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="RTI-Checklist-Training-Regulasi-2027.csv"',
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
