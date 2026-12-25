import type { Metadata } from "next";
import { StrategicLandingPage, strategicMetadata } from "@/components/seo/StrategicLandingPage";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return strategicMetadata("layanan", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <StrategicLandingPage section="layanan" slug={(await params).slug} />;
}
