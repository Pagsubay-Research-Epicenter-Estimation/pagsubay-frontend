import type { EpicenterReport } from "@/lib/types/historical-catalog";

export const MOCK_EPICENTER_REPORTS: EpicenterReport[] = [
  {
    id: "IR-2025-001",
    location: "55 km S 79 E of Cortes (Surigao Del Sur)",
    timestamp: "12 September 2025 - 17:01:59",
    latitude: 9.24,
    longitude: 121.34,
    depthKm: 108.03,
    magnitude: 2.5,
    notes:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris elementum velit at facilisis euismod. Proin non metus leo.",
    submittedBy: "John Doe",
    status: "Pending",
  },
  {
    id: "IR-2025-002",
    location: "18 km NE of Calinan (Davao City)",
    timestamp: "14 September 2025 - 09:18:21",
    latitude: 7.21,
    longitude: 125.49,
    depthKm: 32.14,
    magnitude: 3.1,
    notes:
      "Light shaking reported by nearby barangays. No structural damage indicated in the initial field report.",
    submittedBy: "Maria Santos",
    status: "Approved",
  },
  {
    id: "IR-2025-003",
    location: "22 km NW of Malaybalay (Bukidnon)",
    timestamp: "18 September 2025 - 03:42:10",
    latitude: 8.32,
    longitude: 124.89,
    depthKm: 15.72,
    magnitude: 2.8,
    notes:
      "Instrumental event plotted from station readings. Report remains pending validation.",
    submittedBy: "Alex Rivera",
    status: "Pending",
  },
  {
    id: "IR-2025-004",
    location: "31 km E of Bayugan (Agusan Del Sur)",
    timestamp: "20 September 2025 - 22:09:45",
    latitude: 8.71,
    longitude: 126.03,
    depthKm: 64.2,
    magnitude: 3.4,
    notes:
      "Moderate depth event with isolated felt reports from adjacent municipalities.",
    submittedBy: "Lara Cruz",
    status: "Approved",
  },
  {
    id: "IR-2025-005",
    location: "44 km SE of Hinatuan (Surigao Del Sur)",
    timestamp: "25 September 2025 - 11:37:05",
    latitude: 8.07,
    longitude: 126.62,
    depthKm: 41.88,
    magnitude: 2.9,
    notes:
      "Epicenter estimate generated from mock catalog data for interface testing.",
    submittedBy: "Nico Reyes",
    status: "Pending",
  },
];
