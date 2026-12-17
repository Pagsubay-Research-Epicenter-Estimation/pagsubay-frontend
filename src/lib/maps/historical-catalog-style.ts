import { Point } from "ol/geom";
import type { FeatureLike } from "ol/Feature";
import { Fill, Icon, Stroke, Style } from "ol/style";

function markerIcon(fill: string, width = 34, height = 34) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 24 24" fill="${fill}" stroke="white" stroke-width="1.8"><path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.7" fill="white" stroke="${fill}"/></svg>`,
  )}`;
}

const epicenterStyle = new Style({
  image: new Icon({
    src: markerIcon("#fde047"),
    scale: 1,
    anchor: [0.5, 1],
  }),
});

const selectedEpicenterStyle = new Style({
  image: new Icon({
    src: markerIcon("#facc15", 44, 44),
    scale: 1.15,
    anchor: [0.5, 1],
  }),
});

const radiusStyle = new Style({
  fill: new Fill({ color: "rgba(15, 23, 42, 0.18)" }),
  stroke: new Stroke({ color: "rgba(15, 23, 42, 0.08)", width: 1 }),
});

// Boundary of the searched region, province or city: a pagsubay-sky-600
// (#0284c7) outline over a light tint of the same colour.
export const boundaryHighlightStyle = new Style({
  fill: new Fill({ color: "rgba(2, 132, 199, 0.2)" }),
  stroke: new Stroke({ color: "#0284c7", width: 2 }),
});

export function historicalCatalogFeatureStyle(feature: FeatureLike) {
  if (!(feature.getGeometry() instanceof Point)) return radiusStyle;
  return feature.get("isSelected") ? selectedEpicenterStyle : epicenterStyle;
}
