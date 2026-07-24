/**
 * Build-time map generator.
 *
 * Projects the real Morocco ADM1 boundaries (geoBoundaries gbOpen, ODbL /
 * OpenStreetMap) and the four AREF site coordinates through ONE shared
 * Mercator projection, then writes plain SVG path strings + pixel points to
 * src/lib/moroccoMap.json.
 *
 * Doing this at build time means the app ships no d3 at runtime, and the pins
 * line up with the geometry exactly because both used the same transform.
 *
 * Re-run with:  node scripts/genmap.mjs <path-to-geoBoundaries-MAR-ADM1.geojson>
 */
import { geoMercator, geoPath, geoArea } from "d3-geo";
import fs from "fs";

const SRC = process.argv[2];
if (!SRC || !fs.existsSync(SRC)) {
  console.error("Usage: node scripts/genmap.mjs <geoBoundaries-MAR-ADM1_simplified.geojson>");
  process.exit(1);
}

const gj = JSON.parse(fs.readFileSync(SRC, "utf8"));

/**
 * Normalise ring winding for d3-geo.
 *
 * d3 reads polygons spherically: a backwards-wound exterior ring means "the
 * whole globe except this shape". That silently renders the COMPLEMENT — for
 * Souss-Massa it filled the Atlantic instead of the land.
 *
 * A planar shoelace test is unreliable here, so use d3's own geoArea: a
 * correctly wound region covers a tiny fraction of the sphere, while an
 * inverted one covers nearly all of it (4π sr). Anything over a hemisphere
 * is inverted, so reverse every ring.
 */
const reverseRings = (rings) => rings.map((r) => r.slice().reverse());

let flipped = 0;
for (const f of gj.features) {
  const g = f.geometry;
  if (!g) continue;
  if (geoArea(f) > 2 * Math.PI) {
    if (g.type === "Polygon") g.coordinates = reverseRings(g.coordinates);
    else if (g.type === "MultiPolygon") g.coordinates = g.coordinates.map(reverseRings);
    flipped++;
  }
}
console.log(`winding: ${flipped}/${gj.features.length} features reversed`);

const W = 720;
const H = 430;

// Real coordinates of the four supervised sites.
const CITIES = [
  { id: "Agadir", name: "Agadir", lon: -9.5981, lat: 30.4278, kind: "school" },
  { id: "Inezgane", name: "Inezgane", lon: -9.5359, lat: 30.355, kind: "school" },
  // Academy HQ sits in the Inezgane–Aït Melloul conurbation.
  { id: "AREF", name: "AREF-Central", lon: -9.4986, lat: 30.3389, kind: "hub" },
  { id: "Taroudant", name: "Taroudant", lon: -8.877, lat: 30.4703, kind: "school" },
];

// Visible window: the Souss valley corridor (Agadir coast → Taroudant inland).
const WINDOW = { lon: [-9.92, -8.5], lat: [30.02, 30.78] };

// NOTE: expressed as a MultiPoint of the two opposite corners, not a Polygon.
// d3-geo treats polygons spherically, so a ring wound the "wrong" way is read
// as the whole globe minus the box and fitExtent collapses to world scale.
const bbox = {
  type: "MultiPoint",
  coordinates: [
    [WINDOW.lon[0], WINDOW.lat[0]],
    [WINDOW.lon[1], WINDOW.lat[1]],
  ],
};

/** Geographic bbox of a geometry, in lon/lat. */
const geoBbox = (g) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const walk = (c) => {
    if (typeof c[0] === "number") {
      x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]);
      y0 = Math.min(y0, c[1]); y1 = Math.max(y1, c[1]);
    } else c.forEach(walk);
  };
  walk(g.coordinates);
  return [x0, y0, x1, y1];
};

/**
 * Keep only regions whose geographic bbox overlaps the window.
 * This filter is deliberately geographic rather than projected: a polygon that
 * does NOT intersect the clip rectangle comes back from d3 as the full
 * viewport rect (spherical "everything except this shape"), so filtering on
 * the projected output would silently keep all 12 regions as blank rectangles.
 */
const MARGIN = 0.05; // degrees
const intersectsWindow = (f) => {
  const [x0, y0, x1, y1] = geoBbox(f.geometry);
  return (
    x1 >= WINDOW.lon[0] - MARGIN && x0 <= WINDOW.lon[1] + MARGIN &&
    y1 >= WINDOW.lat[0] - MARGIN && y0 <= WINDOW.lat[1] + MARGIN
  );
};

const proj = geoMercator().fitExtent([[0, 0], [W, H]], bbox);
// Clip the projected stream to the viewport: trims all off-frame geometry
// (huge for regions like Drâa-Tafilalet) and makes fully off-screen regions
// project to an empty path, which is how we filter them out below.
proj.clipExtent([[0, 0], [W, H]]);
const path = geoPath(proj);

// Trim path coordinate precision — sub-pixel decimals are invisible but
// account for most of the file size.
const round = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(n * 10) / 10));

const regions = gj.features
  .filter(intersectsWindow)
  .map((f) => {
    const d = path(f); // null when the feature falls outside the clip extent
    return {
      name: f.properties.shapeName,
      d: d ? round(d) : null,
      soussMassa: f.properties.shapeName === "Souss-Massa",
    };
  })
  // Defensive: drop any path that came back as the bare viewport rectangle
  // (the spherical-complement artifact described above).
  .filter((r) => r.d && r.d !== `M0,0L${W},0L${W},${H}L0,${H}Z`);

const cities = CITIES.map((c) => {
  const [x, y] = proj([c.lon, c.lat]);
  return {
    id: c.id,
    name: c.name,
    kind: c.kind,
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
  };
});

fs.writeFileSync(
  "src/lib/moroccoMap.json",
  JSON.stringify({ width: W, height: H, regions, cities })
);

console.log("regions:", regions.length, "| Souss-Massa:", regions.some((r) => r.soussMassa));
console.log("cities:", cities.map((c) => `${c.name}(${c.x},${c.y})`).join("  "));
console.log("json bytes:", fs.statSync("src/lib/moroccoMap.json").size);
