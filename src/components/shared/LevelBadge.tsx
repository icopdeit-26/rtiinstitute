import React from "react";

const LEVEL_STYLES: Record<string, { label: string; style: React.CSSProperties }> = {
  BASIC: {
    label: "Basic",
    style: { backgroundColor: "color-mix(in srgb, var(--level-basic) 14%, transparent)", color: "var(--level-basic)" },
  },
  INTERMEDIATE: {
    label: "Intermediate",
    style: { backgroundColor: "color-mix(in srgb, var(--level-intermediate) 14%, transparent)", color: "var(--level-intermediate)" },
  },
  ADVANCED: {
    label: "Advanced",
    style: { backgroundColor: "color-mix(in srgb, var(--level-advanced) 14%, transparent)", color: "var(--level-advanced)" },
  },
  EXECUTIVE: {
    label: "Executive",
    style: { backgroundColor: "var(--level-executive-bg)", color: "var(--level-executive-text)" },
  },
};

export function LevelBadge({ level }: { level: string }) {
  const cfg = LEVEL_STYLES[level.toUpperCase()] ?? LEVEL_STYLES.BASIC;
  return (
    <span
      style={cfg.style}
      className="inline-flex items-center rounded px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wider"
    >
      {cfg.label}
    </span>
  );
}
