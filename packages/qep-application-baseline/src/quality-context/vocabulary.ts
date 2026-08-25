/**
 * QC-A closed Quality Context kind catalogue.
 * Unknown kinds fail closed. Expand only with a new Owner decision.
 */
export const QUALITY_CONTEXT_KINDS = [
  "requirement",
  "requirement_baseline",
  "test_plan",
  "test_suite",
  "test_case",
  "test_run",
  "defect",
  "quality_risk",
  "evidence",
  "quality_gate",
  "gate_evaluation",
] as const;

export type QualityContextKind = (typeof QUALITY_CONTEXT_KINDS)[number];

export function isQualityContextKind(value: string): value is QualityContextKind {
  return (QUALITY_CONTEXT_KINDS as readonly string[]).includes(value);
}
