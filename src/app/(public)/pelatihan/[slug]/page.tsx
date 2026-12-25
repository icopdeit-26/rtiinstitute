import type { Metadata } from "next";
import { StrategicLandingPage, strategicMetadata } from "@/components/seo/StrategicLandingPage";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return strategicMetadata("pelatihan", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <StrategicLandingPage section="pelatihan" slug={(await params).slug} />;
}
