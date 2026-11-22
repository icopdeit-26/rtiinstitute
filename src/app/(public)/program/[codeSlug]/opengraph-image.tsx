/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getProgramDetailBySlugOrCode } from "@/lib/catalog/queries";

export const dynamic = "force-dynamic";
export const alt = "Program Pelatihan Perbankan RTI Institute";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

async function loadEmblemDataUri(): Promise<string | null> {
  try {
    const raw = await readFile(join(process.cwd(), "public", "brand", "rti-emblem.png"), "base64");
    return `data:image/png;base64,${raw}`;
  } catch {
    return null;
  }
}

export default async function ProgramOpenGraphImage({
  params,
}: {
  params: Promise<{ codeSlug: string }>;
}) {
  const { codeSlug } = await params;
  const [detail, emblemSrc] = await Promise.all([
    getProgramDetailBySlugOrCode(codeSlug),
    loadEmblemDataUri(),
  ]);

  const title = detail?.program.titleId ?? "Program Pengembangan Kompetensi Perbankan";
  const tagline =
    detail?.program.taglineId ??
    "Program pelatihan perbankan berbasis studi kasus & regulasi OJK terkini.";
  const code = detail?.program.code ?? "RTI-2027";
  const academyName = detail?.program.academy.shortName ?? "Katalog Pelatihan 2027";
  const level = detail?.program.level ?? "INTERMEDIATE";
  const days = detail ? Number(detail.program.days) : 2;
  const durationLabel = days < 1 ? `${Math.round(days * 8)} Jam` : `${days} Hari`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #071528 0%, #0E2240 58%, #1B4B8A 100%)",
          padding: "54px 64px",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            background: "linear-gradient(90deg, #A8843E 0%, #F4CE72 50%, #A8843E 100%)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                background: "#E2C78E",
                color: "#0B1F3A",
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              {code}
            </span>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.28)",
                background: "rgba(255,255,255,0.1)",
                fontSize: 16,
                fontWeight: 700,
                color: "#F8FAFC",
              }}
            >
              {academyName}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {emblemSrc ? (
              <img src={emblemSrc} width={44} height={44} alt="" style={{ objectFit: "contain" }} />
            ) : null}
            <span style={{ fontSize: 22, fontWeight: 800, color: "#FFFFFF" }}>RTI Institute</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 1020 }}>
          <div
            style={{
              fontSize: title.length > 68 ? 40 : 48,
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: -0.8,
              color: "#FFFFFF",
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 22, lineHeight: 1.4, color: "#CBD5E1" }}>
            {tagline.length > 150 ? `${tagline.slice(0, 147)}...` : tagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.18)",
            paddingTop: 22,
          }}
        >
          <div style={{ display: "flex", gap: 28, fontSize: 17, color: "#E2E8F0", fontWeight: 600 }}>
            <span>Level: {level}</span>
            <span>·</span>
            <span>Durasi: {durationLabel}</span>
            <span>·</span>
            <span>In-House / Online / Publik</span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: 10,
              background: "#0F766E",
              color: "#FFFFFF",
              fontSize: 17,
              fontWeight: 700,
            }}
          >
            Proposal &lt; 24 Jam · rtiinstitute.id
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
