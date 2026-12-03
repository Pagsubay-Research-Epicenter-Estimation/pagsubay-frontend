export type RadiusUnit =
  | "km"
  | "mi"
  | "m"
  | "ft"
  | "yd"
  | "nmi"
  | "cm"
  | "mm"
  | "in"
  | "league";

export type RegionOption = {
  name: string;
  center: [number, number];
};

export type EpicenterReportStatus = "Pending" | "Approved";

export type EpicenterReport = {
  id: string;
  location: string;
  timestamp: string;
  latitude: number;
  longitude: number;
  depthKm: number;
  magnitude: number;
  notes: string;
  submittedBy: string;
  status: EpicenterReportStatus;
};
