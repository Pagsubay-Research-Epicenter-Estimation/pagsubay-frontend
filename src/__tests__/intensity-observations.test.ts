import {
  countDistinctReportingLocations,
  estimationIntensity,
  groupIntensityObservations,
  intensityLevel,
  observationCoordinates,
} from "@/lib/maps/intensity-observations";
import type { IntensityObservation } from "@/lib/types/earthquake-report";

function observation(id: string, reportedIntensity: string | null): IntensityObservation {
  return { id, reportedIntensity, location: "Davao City", latitude: 7.07, longitude: 125.61 };
}

describe("intensity map observations", () => {
  it.each([
    ["I", "I"], ["  vi ", "VI"], ["4", "IV"], ["10", "X"], ["Intensity VII", "VII"],
    ["Ⅳ", "IV"], ["5.0", "V"],
    ["IV–V", "Unknown"], ["11", "Unknown"], [null, "Unknown"],
  ])("classifies %s as %s", (value, expected) => {
    expect(intensityLevel(value).label).toBe(expected);
  });

  it("groups equivalent PEIS levels while retaining individual reports", () => {
    const reports = [observation("a", "VI"), observation("b", "4"), observation("c", "IV"), observation("d", null)];
    const groups = groupIntensityObservations(reports);
    expect(groups.map((group) => [group.label, group.observations.map((entry) => entry.id)])).toEqual([
      ["IV", ["b", "c"]], ["VI", ["a"]], ["Unknown", ["d"]],
    ]);
  });

  it("retains precise coordinates and excludes missing or invalid points", () => {
    const report = observation("a", "IV");
    expect(observationCoordinates(report)).toEqual([125.61, 7.07]);
    expect(observationCoordinates({ ...report, latitude: null })).toBeNull();
    expect(observationCoordinates({ ...report, longitude: NaN })).toBeNull();
    expect(observationCoordinates({ ...report, latitude: 91 })).toBeNull();
  });

  it("matches the backend's accepted estimation intensities", () => {
    expect(estimationIntensity(" vi ")).toBe(6);
    expect(estimationIntensity("10")).toBe(10);
    expect(estimationIntensity("5.0")).toBe(0);
    expect(estimationIntensity("Intensity V")).toBe(0);
  });

  it("counts distinct coordinate pairs, excluding missing locations and duplicate stations", () => {
    const report = observation("a", "V");
    expect(countDistinctReportingLocations([
      report,
      { ...report, id: "b", location: "Another name" },
      { ...report, id: "c", latitude: null },
      { ...report, id: "d", longitude: 180 },
      { ...report, id: "e", longitude: -180 },
      { ...report, id: "f", latitude: 8 },
    ])).toBe(3);
  });
});
