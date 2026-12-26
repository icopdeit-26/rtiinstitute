import type { MetadataRoute } from "next";
import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/settings";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${DEFAULT_SITE_SETTINGS.brand.name} — Pelatihan Perbankan & Human Capital Partner`,
    short_name: DEFAULT_SITE_SETTINGS.brand.name,
    description:
      "Katalog pelatihan perbankan & jasa keuangan 2027: academy spesialis, program berbasis regulasi OJK & BI, program flagship, dan Annual Learning Partnership.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F9FC",
    theme_color: "#0B1F3A",
    lang: "id",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/brand/rti-emblem.png",
        sizes: "588x588",
        type: "image/png",
      },
    ],
  };
}
