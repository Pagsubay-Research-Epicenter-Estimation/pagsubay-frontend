import type { RegionOption } from "@/lib/types/historical-catalog";

/**
 * Regions that have a boundary file in public/geo-locations/geojson_region,
 * in official region order. `name` and `designation` follow each file's
 * `region_name`; src/__tests__/location-search.test.ts checks that they match.
 */
export const HISTORICAL_CATALOG_REGIONS: RegionOption[] = [
  {
    id: "ilocos-region-region-i",
    name: "Ilocos Region",
    designation: "Region I",
    keywords: ["Region 1"],
  },
  {
    id: "cagayan-valley-region-ii",
    name: "Cagayan Valley",
    designation: "Region II",
    keywords: ["Region 2"],
  },
  {
    id: "central-luzon-region-iii",
    name: "Central Luzon",
    designation: "Region III",
    keywords: ["Region 3"],
  },
  {
    id: "calabarzon-region-iv-a",
    name: "CALABARZON",
    designation: "Region IV-A",
    keywords: ["Region 4-A", "4A", "IVA"],
  },
  {
    id: "mimaropa-region-iv-b",
    name: "MIMAROPA",
    designation: "Region IV-B",
    keywords: ["Region 4-B", "4B", "IVB"],
  },
  {
    id: "bicol-region-region-v",
    name: "Bicol Region",
    designation: "Region V",
    keywords: ["Region 5"],
  },
  {
    id: "western-visayas-region-vi",
    name: "Western Visayas",
    designation: "Region VI",
    keywords: ["Region 6"],
  },
  {
    id: "central-visayas-region-vii",
    name: "Central Visayas",
    designation: "Region VII",
    keywords: ["Region 7"],
  },
  {
    id: "eastern-visayas-region-viii",
    name: "Eastern Visayas",
    designation: "Region VIII",
    keywords: ["Region 8"],
  },
  {
    id: "zamboanga-peninsula-region-ix",
    name: "Zamboanga Peninsula",
    designation: "Region IX",
    keywords: ["Region 9"],
  },
  {
    id: "northern-mindanao-region-x",
    name: "Northern Mindanao",
    designation: "Region X",
    keywords: ["Region 10"],
  },
  {
    id: "davao-region-region-xi",
    name: "Davao Region",
    designation: "Region XI",
    keywords: ["Region 11"],
  },
  {
    id: "soccsksargen-region-xii",
    name: "SOCCSKSARGEN",
    designation: "Region XII",
    keywords: ["Region 12"],
  },
  {
    id: "caraga-region-xiii",
    name: "Caraga",
    designation: "Region XIII",
    keywords: ["Region 13"],
  },
  {
    id: "national-capital-region",
    name: "National Capital Region",
    designation: "NCR",
    keywords: ["Metro Manila"],
  },
  {
    id: "cordillera-administrative-region-car",
    name: "Cordillera Administrative Region",
    designation: "CAR",
    keywords: [],
  },
  {
    id: "autonomous-region-of-muslim-mindanao-armm",
    name: "Autonomous Region of Muslim Mindanao",
    designation: "ARMM",
    // The boundary data predates BARMM (2019); ARMM is its closest match.
    keywords: ["BARMM", "Bangsamoro"],
  },
];
