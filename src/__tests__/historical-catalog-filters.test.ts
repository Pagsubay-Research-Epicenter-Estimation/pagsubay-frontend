import {
  DEFAULT_HISTORICAL_CATALOG_LOCATION,
  DEFAULT_HISTORICAL_CATALOG_RADIUS,
  getCurrentCatalogMonth,
} from "@/lib/config/historical-catalog";
import {
  loadCatalogFilters,
  saveCatalogFilters,
  type CatalogFilters,
} from "@/lib/maps/historical-catalog-filters";

describe("historical catalog filters", () => {
  let stored: string | null;
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");

  beforeEach(() => {
    stored = null;
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: () => stored,
        setItem: (_key: string, value: string) => { stored = value; },
      },
    });
    jest.useFakeTimers().setSystemTime(new Date("2026-09-30T16:00:00Z"));
  });

  afterEach(() => {
    jest.useRealTimers();
    if (originalStorage) Object.defineProperty(globalThis, "localStorage", originalStorage);
    else Reflect.deleteProperty(globalThis, "localStorage");
  });

  it("defaults to the current Philippine month and configured location and radius", () => {
    expect(getCurrentCatalogMonth()).toBe("2026-10");
    expect(loadCatalogFilters()).toEqual({
      locationId: DEFAULT_HISTORICAL_CATALOG_LOCATION?.id ?? null,
      radius: DEFAULT_HISTORICAL_CATALOG_RADIUS,
      appliedRadius: DEFAULT_HISTORICAL_CATALOG_RADIUS,
      month: "2026-10",
    });
  });

  it("restores a changed region, month, and pending and confirmed radii", () => {
    const filters: CatalogFilters = {
      locationId: "davao-region-region-xi",
      radius: { value: 300, unit: "km" },
      appliedRadius: { value: 100, unit: "mi" },
      month: "2025-09",
    };
    saveCatalogFilters(filters);
    expect(loadCatalogFilters()).toEqual(filters);
  });

  it("falls back to defaults for invalid saved values", () => {
    const defaults = loadCatalogFilters();
    stored = JSON.stringify({ locationId: "unknown", radius: { value: -1, unit: "km" }, month: "2026-13" });
    expect(loadCatalogFilters()).toEqual(defaults);
    stored = "invalid json";
    expect(loadCatalogFilters()).toEqual(defaults);
  });

  it("restores an old city selection as its parent region", () => {
    stored = JSON.stringify({ locationId: "davao-region-region-xi.davao-del-sur.davao-city", month: "2025-09" });
    expect(loadCatalogFilters()).toMatchObject({
      locationId: "davao-region-region-xi",
      month: "2025-09",
    });
  });
});
