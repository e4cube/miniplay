/**
 * A deterministic 5 km coastal route, parameterized in metres of centreline arc
 * length. Repeated laps translate the route by its endpoint displacement, so
 * free driving has no position, heading, or curvature discontinuity.
 * Heading is positive to road-right: tangent = (sin(heading), -cos(heading)).
 */
export const TRACK_LENGTH = 5000;

const SECTIONS = Object.freeze([
  Object.freeze({ index: 0, id: 'coast', name: '落日海岸', description: '沿着海岸线，驶入舒展的右弯', start: 0, end: 950 }),
  Object.freeze({ index: 1, id: 'palm', name: '棕榈 S 弯', description: '连续反向弯道，保持节奏', start: 950, end: 1900 }),
  Object.freeze({ index: 2, id: 'cliff', name: '临海悬崖', description: '收油减速，穿过紧凑的临海弯道', start: 1900, end: 2900 }),
  Object.freeze({ index: 3, id: 'pass', name: '山麓连弯', description: '在山脚下寻找流畅的行车线', start: 2900, end: 3950 }),
  Object.freeze({ index: 4, id: 'sprint', name: '极速直道', description: '最后一组弯道后，全速冲向终点', start: 3950, end: TRACK_LENGTH }),
]);

// [start, end, peak heading]. Raised cosine pulses give continuous heading and
// curvature, include true straights, and never exceed 0.56 radians. The first
// change of direction starts at 60 m; sharper curves appear in later sectors.
const BENDS = [
  [60, 620, .56],
  [1030, 1340, -.53], [1390, 1700, .53],
  [2010, 2270, .54], [2330, 2630, -.56],
  [3020, 3370, -.55], [3440, 3780, .50],
  [4110, 4380, .44],
];

function directionAt(s) {
  for (const [start, end, amplitude] of BENDS) {
    if (s <= start) break;
    if (s >= end) continue;
    const phase = 2 * Math.PI * (s - start) / (end - start);
    return {
      heading: amplitude * .5 * (1 - Math.cos(phase)),
      curvature: amplitude * Math.PI / (end - start) * Math.sin(phase),
    };
  }
  return { heading: 0, curvature: 0 };
}

const STEP = .5;
const COUNT = TRACK_LENGTH / STEP;
const xs = new Float64Array(COUNT + 1), zs = new Float64Array(COUNT + 1);
const txs = new Float64Array(COUNT + 1), tzs = new Float64Array(COUNT + 1);
// Simpson integration keeps the centreline in arc-length units. Hermite
// interpolation below uses the exact unit tangents at both table endpoints.
for (let i = 0; i <= COUNT; i++) {
  const heading = directionAt(i * STEP).heading;
  txs[i] = Math.sin(heading); tzs[i] = -Math.cos(heading);
  if (i > 0) {
    const midpoint = directionAt((i - .5) * STEP).heading;
    xs[i] = xs[i - 1] + STEP / 6 * (txs[i - 1] + 4 * Math.sin(midpoint) + txs[i]);
    zs[i] = zs[i - 1] + STEP / 6 * (tzs[i - 1] - 4 * Math.cos(midpoint) + tzs[i]);
  }
}

const finite = value => Number.isFinite(value) ? value : 0;

export function sampleTrack(distance) {
  const d = finite(distance), lap = Math.floor(d / TRACK_LENGTH);
  const s = d - lap * TRACK_LENGTH;
  const index = Math.min(COUNT - 1, Math.floor(s / STEP));
  const t = (s - index * STEP) / STEP, t2 = t * t, t3 = t2 * t;
  const a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t;
  const c = -2 * t3 + 3 * t2, e = t3 - t2;
  const direction = directionAt(s);
  return {
    x: lap * xs[COUNT] + a * xs[index] + b * STEP * txs[index] + c * xs[index + 1] + e * STEP * txs[index + 1],
    y: 0,
    z: lap * zs[COUNT] + a * zs[index] + b * STEP * tzs[index] + c * zs[index + 1] + e * STEP * tzs[index + 1],
    heading: direction.heading,
    curvature: direction.curvature,
    section: SECTIONS.find(section => s < section.end) || SECTIONS[0],
  };
}

// World generation requests many points against one origin each frame. Cache
// that one origin without sharing the mutable sample returned to callers.
let cachedOriginDistance = NaN, cachedOrigin, originCos = 1, originSin = 0;
/** Project a road point into the origin centreline's tangent frame. */
export function projectTrack(distance, offset = 0, originDistance = 0) {
  const origin = finite(originDistance);
  if (origin !== cachedOriginDistance) {
    cachedOriginDistance = origin; cachedOrigin = sampleTrack(origin);
    originCos = Math.cos(cachedOrigin.heading); originSin = Math.sin(cachedOrigin.heading);
  }
  const point = sampleTrack(distance), lateral = finite(offset);
  const dx = point.x + lateral * Math.cos(point.heading) - cachedOrigin.x;
  const dz = point.z + lateral * Math.sin(point.heading) - cachedOrigin.z;
  return {
    x: dx * originCos + dz * originSin,
    y: 0,
    z: -dx * originSin + dz * originCos,
    heading: point.heading - cachedOrigin.heading,
  };
}

/**
 * HUD advisory. Distance is metres to the first appreciable curvature (zero
 * while inside it), recommendedSpeed is km/h, and curvature is the signed peak
 * of that bend. A straight advisory uses the requested lookahead distance.
 */
export function upcomingTurn(distance, lookahead = 300) {
  const d = finite(distance), range = Math.max(0, finite(lookahead));
  const threshold = .00065;
  let found = null;
  for (let ahead = 0; ahead <= range; ahead += 5) {
    const k = sampleTrack(d + ahead).curvature;
    if (Math.abs(k) > threshold) { found = { ahead, sign: Math.sign(k), peak: k }; break; }
  }
  if (!found) return { direction: 'straight', distance: range, severity: 'gentle', recommendedSpeed: 320, curvature: 0 };
  // Follow the detected bend to its exit, including its apex even when the apex
  // lies slightly beyond the visible advisory range.
  for (let ahead = found.ahead + 5; ahead <= found.ahead + 600; ahead += 5) {
    const k = sampleTrack(d + ahead).curvature;
    if (Math.sign(k) !== found.sign || Math.abs(k) < threshold) break;
    if (Math.abs(k) > Math.abs(found.peak)) found.peak = k;
  }
  const magnitude = Math.abs(found.peak);
  return {
    direction: found.sign > 0 ? 'right' : 'left',
    distance: found.ahead,
    severity: magnitude >= .0053 ? 'tight' : magnitude >= .0032 ? 'medium' : 'gentle',
    recommendedSpeed: Math.round(Math.max(130, Math.min(300, Math.sqrt(12 / magnitude) * 3.6)) / 10) * 10,
    curvature: found.peak,
  };
}
