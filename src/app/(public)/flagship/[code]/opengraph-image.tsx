/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";
export const alt = "Program Flagship Pelatihan Perbankan RTI Institute";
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

export default async function FlagshipOpenGraphImage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const [flg, emblemSrc] = await Promise.all([
    prisma.flagship.findFirst({
      where: {
        status: "PUBLISHED",
        deletedAt: null,
        OR: [{ slug: code.toLowerCase() }, { code: { equals: code, mode: "insensitive" } }],
      },
      include: { academy: { select: { shortName: true } } },
    }),
    loadEmblemDataUri(),
  ]);

  const title = flg?.titleId ?? "Program Flagship Perbankan 2027";
  const tagline =
    flg?.taglineId ?? "Learning Journey 4 Tahap (Diagnose, Learn, Apply, Review) & Opsi A/B/C.";
  const flgCode = flg?.code ?? "FLAGSHIP 2027";
  const durationLabel = flg?.durationLabel ?? "2–3 Hari";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #071528 0%, #10243D 55%, #7C5E22 100%)",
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
            background: "linear-gradient(90deg, #E2C78E 0%, #F7DC91 50%, #A8843E 100%)",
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
              FLAGSHIP · {flgCode}
            </span>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.28)",
                background: "rgba(255,255,255,0.1)",
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              4-Stage Learning Journey
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {emblemSrc ? (
              <img src={emblemSrc} width={44} height={44} alt="" style={{ objectFit: "contain" }} />
            ) : null}
            <span style={{ fontSize: 22, fontWeight: 800 }}>RTI Institute</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 1020 }}>
          <div
            style={{
              fontSize: title.length > 64 ? 42 : 48,
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: -0.8,
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 22, lineHeight: 1.4, color: "#E2E8F0" }}>
            {tagline.length > 150 ? `${tagline.slice(0, 147)}...` : tagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: 22,
          }}
        >
          <div style={{ display: "flex", gap: 24, fontSize: 17, color: "#F8FAFC", fontWeight: 600 }}>
            <span>Durasi: {durationLabel}</span>
            <span>·</span>
            <span>Opsi Investasi A / B / C</span>
            <span>·</span>
            <span>{flg?.academy?.shortName ?? "Flagship 2027"}</span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: 10,
              background: "#0B1F3A",
              border: "1px solid #E2C78E",
              color: "#E2C78E",
              fontSize: 17,
              fontWeight: 700,
            }}
          >
            rtiinstitute.id
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
