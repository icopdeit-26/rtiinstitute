/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getCatalogStats } from "@/lib/catalog/queries";

export const alt = "RTI Institute — Katalog Pelatihan Perbankan & Jasa Keuangan 2027";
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

export const dynamic = "force-dynamic";

export default async function OpenGraphImage() {
  const stats = await getCatalogStats().catch(() => null);
  const emblemSrc = await loadEmblemDataUri();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #071528 0%, #0B1F3A 55%, #163A6D 100%)",
          padding: "56px 64px",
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
            background: "linear-gradient(90deg, #A8843E 0%, #F2CD72 50%, #A8843E 100%)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {emblemSrc ? (
              <img src={emblemSrc} width={64} height={64} alt="" style={{ objectFit: "contain" }} />
            ) : null}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.5, color: "#FFFFFF" }}>
                RTI Institute
              </span>
              <span style={{ fontSize: 15, fontWeight: 600, color: "#E2C78E", letterSpacing: 1.4 }}>
                STRATEGIC LEARNING &amp; HUMAN CAPITAL PARTNER
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px 20px",
              borderRadius: 999,
              border: "1px solid rgba(226, 199, 142, 0.45)",
              background: "rgba(226, 199, 142, 0.12)",
              fontSize: 16,
              fontWeight: 700,
              color: "#F3D388",
            }}
          >
            KATALOG 2027 · IN-HOUSE &amp; PUBLIK
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 980, gap: 18 }}>
          <div
            style={{
              fontSize: 52,
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: -1,
              color: "#FFFFFF",
            }}
          >
            Pelatihan Perbankan &amp; Jasa Keuangan Berbasis Regulasi OJK &amp; BI
          </div>
          <div style={{ fontSize: 22, lineHeight: 1.45, color: "#CBD5E1" }}>
            Developing People. Strengthening Institutions. Transforming Banking. — Proposal &amp; silabus 25 elemen siap dalam &lt; 24 jam kerja.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: 24,
          }}
        >
          <div style={{ display: "flex", gap: 36 }}>
            {[
              ...(stats ? [
                { value: String(stats.academies), label: "Academy Spesialis" },
                { value: String(stats.programs), label: "Program Katalog" },
                { value: String(stats.flagships), label: "Program Flagship" },
                { value: String(stats.pathways), label: "Learning Pathway" },
              ] : []),
            ].map((stat) => (
              <div key={stat.label} style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 28, fontWeight: 800, color: "#E2C78E" }}>{stat.value}</span>
                <span style={{ fontSize: 14, color: "#CBD5E1" }}>{stat.label}</span>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 18,
              fontWeight: 700,
              color: "#FFFFFF",
              background: "#0F766E",
              padding: "12px 24px",
              borderRadius: 12,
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
