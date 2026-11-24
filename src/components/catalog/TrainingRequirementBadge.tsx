import { ShieldCheck } from "lucide-react";
import {
  getTrainingRequirementLabel,
  type TrainingRequirement,
} from "@/lib/catalog/mandatory-training";

export function TrainingRequirementBadge({
  requirement,
  programCode,
  label,
}: {
  requirement: TrainingRequirement;
  programCode?: string;
  label?: string;
}) {
  const resolvedLabel = label ?? getTrainingRequirementLabel(requirement, programCode);
  const tone = {
    annual: "bg-rose-800 text-white",
    certification: "bg-indigo-800 text-white",
    supporting: "bg-amber-100 text-amber-950",
  }[requirement];

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold leading-snug ${tone}`}
    >
      <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
      <span>{resolvedLabel}</span>
    </span>
  );
}
