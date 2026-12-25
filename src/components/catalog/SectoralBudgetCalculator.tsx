"use client";

import React, { useState } from "react";
import { Calculator } from "lucide-react";
import { SECTORAL_TRAINING_BUDGET_MANDATES } from "@/lib/catalog/mandatory-training";

function formatBillionIdr(valueInBillions: number): string {
  if (!Number.isFinite(valueInBillions) || valueInBillions < 0) return "Rp 0";
  if (valueInBillions >= 1) {
    return `Rp ${valueInBillions.toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} M`;
  }
  const millions = valueInBillions * 1000;
  return `Rp ${millions.toLocaleString("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  })} jt`;
}

export function SectoralBudgetCalculator() {
  const [sectorKey, setSectorKey] = useState(SECTORAL_TRAINING_BUDGET_MANDATES[0].sectorKey);
  const [personnelExpenseBillion, setPersonnelExpenseBillion] = useState<string>("500");

  const activeMandate =
    SECTORAL_TRAINING_BUDGET_MANDATES.find((item) => item.sectorKey === sectorKey) ??
    SECTORAL_TRAINING_BUDGET_MANDATES[0];

  const numericExpense = Number.parseFloat(personnelExpenseBillion.replace(",", "."));
  const safeExpense = Number.isFinite(numericExpense) && numericExpense > 0 ? numericExpense : 0;
  const minimumBudgetBillion = safeExpense * activeMandate.rate;

  return (
    <div className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--royal)]">
        <Calculator className="h-4 w-4 text-[var(--gold-ink)]" aria-hidden="true" />
        Simulasi Indikatif Minimum Anggaran Pengembangan SDM (OJK)
      </div>
      <div className="mt-3 grid gap-4 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5">
          <label
            htmlFor="ojk-sector-select"
            className="block text-xs font-bold text-[var(--text-primary)]"
          >
            Sektor Institusi
          </label>
          <select
            id="ojk-sector-select"
            value={sectorKey}
            onChange={(e) => setSectorKey(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-3 text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--royal)] focus:outline-none"
          >
            {SECTORAL_TRAINING_BUDGET_MANDATES.map((item) => (
              <option key={item.sectorKey} value={item.sectorKey}>
                {item.sector} ({item.percentage} — {item.regulation})
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label
            htmlFor="personnel-expense-input"
            className="block text-xs font-bold text-[var(--text-primary)]"
          >
            Basis Beban SDM / Gaji Kotor (Rp Miliar)
          </label>
          <input
            id="personnel-expense-input"
            type="number"
            min="0"
            step="10"
            inputMode="decimal"
            value={personnelExpenseBillion}
            onChange={(e) => setPersonnelExpenseBillion(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--card-bg)] px-3 font-mono text-xs font-bold text-[var(--text-primary)] focus:border-[var(--royal)] focus:outline-none"
          />
        </div>

        <div className="rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-white md:col-span-3">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#E2C78E]">
            Indikasi Minimum ({activeMandate.percentage})
          </p>
          <p className="mt-0.5 font-editorial text-xl font-bold tabular-nums">
            {formatBillionIdr(minimumBudgetBillion)}
          </p>
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-[var(--text-secondary)]">
        Basis perhitungan {activeMandate.regulation}:{" "}
        <strong className="text-[var(--text-primary)]">{activeMandate.basis}</strong>.{" "}
        {activeMandate.note ? `${activeMandate.note} ` : ""}
        Angka merupakan ilustrasi perencanaan anggaran internal institusi (M = miliar rupiah),
        bukan ketentuan penetapan kontrak maupun alokasi khusus vendor eksternal.
      </p>
    </div>
  );
}
