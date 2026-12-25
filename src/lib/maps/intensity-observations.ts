import type { IntensityObservation } from "@/lib/types/earthquake-report";

// PEIS colors from the supplied reference, shared by the map and filters.
const LEVELS = [
  { label: "I", color: "text-[#ffffff]" },
  { label: "II", color: "text-[#d9d9d9]" },
  { label: "III", color: "text-[#c2c9df]" },
  { label: "IV", color: "text-[#a4d9e2]" },
  { label: "V", color: "text-[#98d29d]" },
  { label: "VI", color: "text-[#ffec35]" },
  { label: "VII", color: "text-[#ffc526]" },
  { label: "VIII", color: "text-[#ea8a29]" },
  { label: "IX", color: "text-[#f2633c]" },
  { label: "X", color: "text-[#ee3b3b]" },
] as const;

const UNCLASSIFIED = { label: "Unknown", color: "text-slate-400" } as const;

export function intensityLevel(value: string | null) {
  const normalized = String(value ?? "").normalize("NFKC").trim().toUpperCase().replace(/^INTENSITY\s+/, "");
  const numeric = normalized.replace(/\.0+$/, "");
  const index = LEVELS.findIndex(
    (level, position) => normalized === level.label || numeric === String(position + 1),
  );
  return index < 0 ? UNCLASSIFIED : LEVELS[index];
}

export function observationCoordinates(observation: IntensityObservation): [number, number] | null {
  const { longitude, latitude } = observation;
  if (
    typeof longitude !== "number" || typeof latitude !== "number" ||
    !Number.isFinite(longitude) || !Number.isFinite(latitude) ||
    Math.abs(longitude) > 180 || Math.abs(latitude) > 90
  ) return null;

  return [longitude, latitude];
}

export function groupIntensityObservations(observations: IntensityObservation[]) {
  const groups = [...LEVELS, UNCLASSIFIED].map((level) => ({
    ...level,
    observations: [] as IntensityObservation[],
  }));

  for (const observation of observations) {
    const group = groups.find((entry) => entry.label === intensityLevel(observation.reportedIntensity).label);
    group?.observations.push(observation);
  }

  return groups.filter((group) => group.observations.length > 0);
}

/** Match the backend's accepted numeric and Roman intensity values. */
export function estimationIntensity(value: string | null): number {
  const text = value?.trim().toUpperCase() ?? "";
  return /^(?:[1-9]|10)$/.test(text)
    ? Number(text)
    : LEVELS.findIndex((level) => level.label === text) + 1;
}

/** Use the same coordinate identity as the backend's station deduplication. */
export function observationCoordinateKey(observation: IntensityObservation): string | null {
  const coordinates = observationCoordinates(observation);
  if (!coordinates) return null;
  const [longitude, latitude] = coordinates;
  return `${latitude},${longitude === 180 ? -180 : longitude}`;
}

export function countDistinctReportingLocations(observations: IntensityObservation[]): number {
  return new Set(observations.map(observationCoordinateKey).filter((key) => key !== null)).size;
}
