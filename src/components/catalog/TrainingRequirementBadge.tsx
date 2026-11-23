import { ShieldCheck } from "lucide-react";
import { TRAINING_REQUIREMENTS, type TrainingRequirement } from "@/lib/catalog/mandatory-training";

export function TrainingRequirementBadge({ requirement }: { requirement: TrainingRequirement }) {
  const { label } = TRAINING_REQUIREMENTS[requirement];
  const tone = requirement === "annual"
    ? "bg-rose-800 text-white"
    : "bg-amber-100 text-amber-950";

  return (
    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${tone}`}>
      <ShieldCheck className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
