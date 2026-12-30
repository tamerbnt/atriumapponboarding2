import React, { useEffect, useRef, useCallback } from 'react';
import {
  BRAND_COLORS,
  LOCKUP_METRICS,
  MARK_DIAMOND,
  MARK_PETALS,
  WORDMARK_LETTERS,
  WORDMARK_ORDER,
} from '@/atrium/components/Logo/atriumBrandData';

const PLAY_START_TIME = 0.32; // Skip initial still beat for instant reaction on click/type
const PLAY_END_TIME = 3.82;   // Locks cleanly back onto exact official Atrium v1.0 geometry

type LetterKey = 'a' | 't' | 'r' | 'i' | 'u' | 'm';

const MARK_CX = LOCKUP_METRICS.horizontal.markCenter[0]; // 373.5
const MARK_CY = LOCKUP_METRICS.horizontal.markCenter[1]; // 381.5
const IDOT_CX = LOCKUP_METRICS.horizontal.iDotCenter[0]; // 2023.1
const IDOT_CY = LOCKUP_METRICS.horizontal.iDotCenter[1]; // 181.0
const IDOT_SCALE = LOCKUP_METRICS.horizontal.iDotScale; // 0.7435

// Outward diagonal unit vectors for MARK_PETALS[0..3]
const PETAL_DIRS: readonly [number, number][] = [
  [0.7071, -0.7071], // 0 top-right (facing wordmark)
  [0.7071, 0.7071],  // 1 bottom-right (facing wordmark)
  [-0.7071, 0.7071], // 2 bottom-left (rear anchor)
  [-0.7071, -0.7071], // 3 top-left (rear anchor)
];

const LETTER_X = {
  a: 1108,
  t: 1496,
  r: 1779,
  i: 2023,
  u: 2336,
  m: 2930,
} as const;

// ---------------------------------------------------------------------------
// Pre-parsed SVG path cache for exact anatomical Bézier articulation
// ---------------------------------------------------------------------------

interface PathCmd {
  type: 'M' | 'L' | 'C' | 'Z';
  coords: Float64Array;
}

function parseSvgPath(d: string): PathCmd[] {
  const tokens = d.match(/[MLCZmlcz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return [];
  const cmds: PathCmd[] = [];
  let i = 0;
  let current: 'M' | 'L' | 'C' | 'Z' = 'M';

  while (i < tokens.length) {
    const tok = tokens[i];
    if (tok === 'M' || tok === 'L' || tok === 'C' || tok === 'Z') {
      current = tok;
      i += 1;
      if (current === 'Z') {
        cmds.push({ type: 'Z', coords: new Float64Array(0) });
        continue;
      }
    }
    const arity = current === 'C' ? 6 : 2;
    const coords = new Float64Array(arity);
    for (let k = 0; k < arity; k++) {
      coords[k] = Number(tokens[i + k] ?? 0);
    }
    i += arity;
    cmds.push({ type: current, coords });
    if (current === 'M') current = 'L';
  }
  return cmds;
}

const PARSED_LETTERS: Record<LetterKey, PathCmd[]> = {
  a: parseSvgPath(WORDMARK_LETTERS.a),
  t: parseSvgPath(WORDMARK_LETTERS.t),
  r: parseSvgPath(WORDMARK_LETTERS.r),
  i: parseSvgPath(WORDMARK_LETTERS.i),
  u: parseSvgPath(WORDMARK_LETTERS.u),
  m: parseSvgPath(WORDMARK_LETTERS.m),
};

function deformPath(
  cmds: PathCmd[],
  fn: (x: number, y: number, out: [number, number]) => void
): string {
  const parts: string[] = new Array(cmds.length);
  const out: [number, number] = [0, 0];

  for (let i = 0; i < cmds.length; i++) {
    const cmd = cmds[i];
    if (cmd.type === 'Z') {
      parts[i] = 'Z';
      continue;
    }
    const c = cmd.coords;
    if (cmd.type === 'C') {
      fn(c[0], c[1], out);
      const x1 = out[0].toFixed(1);
      const y1 = out[1].toFixed(1);
      fn(c[2], c[3], out);
      const x2 = out[0].toFixed(1);
      const y2 = out[1].toFixed(1);
      fn(c[4], c[5], out);
      parts[i] = `C${x1},${y1} ${x2},${y2} ${out[0].toFixed(1)},${out[1].toFixed(1)}`;
    } else {
      fn(c[0], c[1], out);
      parts[i] = `${cmd.type}${out[0].toFixed(1)},${out[1].toFixed(1)}`;
    }
  }
  return parts.join('');
}

// ---------------------------------------------------------------------------
// Precision math & physical curve helpers
// ---------------------------------------------------------------------------

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function seg(time: number, start: number, end: number): number {
  return clamp01((time - start) / (end - start));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function gravityArcEase(u: number, hangBias = 0.65): number {
  if (u <= 0.5) {
    const k = u * 2;
    return 0.5 * (1 - Math.pow(1 - k, 1 + hangBias * 2.3));
  }
  const k = (u - 0.5) * 2;
  return 0.5 + 0.5 * Math.pow(k, 1 + hangBias * 2.3);
}

function dampedWave(dt: number, freqHz: number, decay: number): number {
  if (dt <= 0) return 0;
  return Math.exp(-decay * dt) * Math.cos(dt * freqHz * Math.PI * 2);
}

function dampedImpulse(dt: number, freqHz: number, decay: number): number {
  if (dt <= 0) return 0;
  return Math.exp(-decay * dt) * Math.sin(dt * freqHz * Math.PI * 2);
}

function quadBezier(
  p0x: number,
  p0y: number,
  cpx: number,
  cpy: number,
  p1x: number,
  p1y: number,
  t: number
): [number, number] {
  const u = 1 - t;
  return [
    u * u * p0x + 2 * u * t * cpx + t * t * p1x,
    u * u * p0y + 2 * u * t * cpy + t * t * p1y,
  ];
}

function quadTangent(
  p0x: number,
  p0y: number,
  cpx: number,
  cpy: number,
  p1x: number,
  p1y: number,
  t: number
): [number, number] {
  return [
    2 * (1 - t) * (cpx - p0x) + 2 * t * (p1x - cpx),
    2 * (1 - t) * (cpy - p0y) + 2 * t * (p1y - cpy),
  ];
}

function rotatePoint(
  x: number,
  y: number,
  px: number,
  py: number,
  deg: number,
  out: [number, number]
) {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const rx = x - px;
  const ry = y - py;
  out[0] = px + rx * c - ry * s;
  out[1] = py + rx * s + ry * c;
}

function proximityWeight(diamondX: number, targetX: number, radius: number): number {
  const d = (diamondX - targetX) / radius;
  return Math.exp(-d * d);
}

function applyHitStops(rawT: number): number {
  if (rawT >= 1.74 && rawT < 1.79) return 1.74;
  if (rawT >= 2.06 && rawT < 2.1) return 2.06;
  if (rawT >= 2.68 && rawT < 2.715) return 2.68;
  return rawT;
}

// ---------------------------------------------------------------------------
// Anatomical parameter sets (0 = bit-for-bit official Atrium v1.0)
// ---------------------------------------------------------------------------

interface ADeform {
  tx: number;
  bowlDip: number;
  crownLean: number;
  legX: number;
  legY: number;
}

interface TDeform {
  tx: number;
  mastLean: number;
  topStretch: number;
  armRot: number;
  tailX: number;
  tailY: number;
}

interface RDeform {
  tx: number;
  stemLean: number;
  footX: number;
  footY: number;
  armRot: number;
}

interface IDeform {
  ty: number;
  heightDelta: number;
  spineBend: number;
  topShift: number;
  footX: number;
}

interface UDeform {
  tx: number;
  leftCapY: number;
  leftSplay: number;
  rightCapY: number;
  rightSplay: number;
  bowlSag: number;
  bowlShiftX: number;
}

interface MDeform {
  tx: number;
  leg1X: number;
  leg1Y: number;
  leg2X: number;
  leg2Y: number;
  leg3X: number;
  leg3Y: number;
  upperLean: number;
}

interface PetalPose {
  spread: number;
  twist: number;
  scale: number;
}

interface DiamondPose {
  x: number;
  y: number;
  scale: number;
  sx: number;
  sy: number;
  rot: number;
  velAngle: number;
}

interface FrameState {
  a: ADeform;
  t: TDeform;
  r: RDeform;
  i: IDeform;
  u: UDeform;
  m: MDeform;
  markGroup: { tx: number; ty: number; rot: number; scale: number };
  petals: [PetalPose, PetalPose, PetalPose, PetalPose];
  diamondA: DiamondPose;
  diamondB: DiamondPose;
}

function zeroA(): ADeform {
  return { tx: 0, bowlDip: 0, crownLean: 0, legX: 0, legY: 0 };
}
function zeroT(): TDeform {
  return { tx: 0, mastLean: 0, topStretch: 0, armRot: 0, tailX: 0, tailY: 0 };
}
function zeroR(): RDeform {
  return { tx: 0, stemLean: 0, footX: 0, footY: 0, armRot: 0 };
}
function zeroI(): IDeform {
  return { ty: 0, heightDelta: 0, spineBend: 0, topShift: 0, footX: 0 };
}
function zeroU(): UDeform {
  return { tx: 0, leftCapY: 0, leftSplay: 0, rightCapY: 0, rightSplay: 0, bowlSag: 0, bowlShiftX: 0 };
}
function zeroM(): MDeform {
  return { tx: 0, leg1X: 0, leg1Y: 0, leg2X: 0, leg2Y: 0, leg3X: 0, leg3Y: 0, upperLean: 0 };
}

function maxAbs(vals: number[]): number {
  let m = 0;
  for (let i = 0; i < vals.length; i++) {
    const a = Math.abs(vals[i]);
    if (a > m) m = a;
  }
  return m;
}

// ---------------------------------------------------------------------------
// Precision machined anatomical kernels
// ---------------------------------------------------------------------------

function applyADeform(x: number, y: number, d: ADeform, out: [number, number]) {
  let nx = x + d.tx;
  let ny = y;
  nx += d.crownLean * (1 - smoothstep(230, 505, y));
  const bowlMask = 1 - smoothstep(1152, 1212, x);
  ny += d.bowlDip * bowlMask * (1 - smoothstep(175, 515, y));
  const rightCol = smoothstep(1156, 1202, x);
  nx += rightCol * d.legX * smoothstep(340, 500, y);
  ny += rightCol * d.legY * smoothstep(335, 485, y);
  out[0] = nx;
  out[1] = ny;
}

function applyTDeform(x: number, y: number, d: TDeform, out: [number, number]) {
  let nx = x + d.tx;
  let ny = y;
  nx += d.mastLean * (1 - smoothstep(175, 520, y));
  const topCapMask = (1 - smoothstep(1476, 1514, x)) * (1 - smoothstep(170, 270, y));
  ny -= d.topStretch * topCapMask;
  const armW = smoothstep(1480, 1516, x) * (1 - smoothstep(298, 344, y));
  if (armW > 0.001 && Math.abs(d.armRot) > 0.01) {
    const rotOut: [number, number] = [0, 0];
    rotatePoint(nx, ny, 1490, 246, d.armRot * armW, rotOut);
    nx = rotOut[0];
    ny = rotOut[1];
  }
  const tailMask = smoothstep(436, 518, y) * smoothstep(1426, 1512, x);
  nx += d.tailX * tailMask;
  ny += d.tailY * tailMask;
  out[0] = nx;
  out[1] = ny;
}

function applyRDeform(x: number, y: number, d: RDeform, out: [number, number]) {
  let nx = x + d.tx;
  let ny = y;
  nx += d.stemLean * (1 - smoothstep(225, 535, y));
  const stemOnly = 1 - smoothstep(1755, 1802, x);
  nx += d.footX * stemOnly * smoothstep(390, 515, y);
  ny += d.footY * stemOnly * smoothstep(380, 505, y);
  const armW = smoothstep(1726, 1784, x) * (1 - smoothstep(316, 356, y));
  if (armW > 0.001 && Math.abs(d.armRot) > 0.01) {
    const rotOut: [number, number] = [0, 0];
    rotatePoint(nx, ny, 1756, 258, d.armRot * armW, rotOut);
    nx = rotOut[0];
    ny = rotOut[1];
  }
  out[0] = nx;
  out[1] = ny;
}

function applyIDeform(x: number, y: number, d: IDeform, out: [number, number]) {
  let nx = x;
  let ny = y + d.ty;
  const u = clamp01((519 - y) / (519 - 366));
  const s = u * u * (3 - 2 * u);
  ny -= d.heightDelta * s;
  const bow = Math.sin(u * Math.PI);
  nx += d.spineBend * bow + d.topShift * s + d.footX * (1 - s);
  out[0] = nx;
  out[1] = ny;
}

function applyUDeform(x: number, y: number, d: UDeform, out: [number, number]) {
  let nx = x + d.tx;
  let ny = y;
  const leftMask = 1 - smoothstep(2274, 2362, x);
  const rightMask = smoothstep(2320, 2402, x);
  ny += d.leftCapY * leftMask * smoothstep(458, 356, y);
  ny += d.rightCapY * rightMask * smoothstep(458, 246, y);
  nx += d.leftSplay * leftMask * smoothstep(495, 330, y);
  nx += d.rightSplay * rightMask * smoothstep(495, 200, y);
  const centerBell = Math.exp(-Math.pow((x - 2336) / 145, 2));
  ny += d.bowlSag * smoothstep(398, 534, y) * (0.45 + 0.55 * centerBell);
  nx += d.bowlShiftX * smoothstep(388, 548, y) * (1 - Math.abs((x - 2336) / 240) * 0.35);
  out[0] = nx;
  out[1] = ny;
}

function applyMDeform(x: number, y: number, d: MDeform, out: [number, number]) {
  let nx = x + d.tx;
  let ny = y;
  const w1 = 1 - smoothstep(2722, 2842, x);
  const w3 = smoothstep(3018, 3138, x);
  const w2 = Math.max(0, 1 - w1 - w3);
  const legShear = smoothstep(300, 525, y);
  const legLift = smoothstep(285, 505, y);
  const localDy = w1 * d.leg1Y + w2 * d.leg2Y + w3 * d.leg3Y;
  const localDx = w1 * d.leg1X + w2 * d.leg2X + w3 * d.leg3X;
  nx += localDx * legShear + d.upperLean * (1 - smoothstep(215, 520, y));
  ny += localDy * (0.15 + 0.85 * legLift);
  out[0] = nx;
  out[1] = ny;
}

// ---------------------------------------------------------------------------
// Version 6 Choreography — tuned for top-center viewport clearance
// ---------------------------------------------------------------------------

function evaluateFrame(rawT: number): FrameState {
  const t = applyHitStops(rawT);

  const a = zeroA();
  const tt = zeroT();
  const r = zeroR();
  const ii = zeroI();
  const u = zeroU();
  const m = zeroM();

  const markGroup = { tx: 0, ty: 0, rot: 0, scale: 1 };
  const petals: [PetalPose, PetalPose, PetalPose, PetalPose] = [
    { spread: 0, twist: 0, scale: 1 },
    { spread: 0, twist: 0, scale: 1 },
    { spread: 0, twist: 0, scale: 1 },
    { spread: 0, twist: 0, scale: 1 },
  ];

  let diamondA: DiamondPose = {
    x: IDOT_CX,
    y: IDOT_CY,
    scale: IDOT_SCALE,
    sx: 1,
    sy: 1,
    rot: 0,
    velAngle: 0,
  };

  let diamondB: DiamondPose = {
    x: MARK_CX,
    y: MARK_CY,
    scale: 1,
    sx: 1,
    sy: 1,
    rot: 0,
    velAngle: 0,
  };

  // LOAD (0.32 -> 0.84) — slow weighted coil + live kerning tighten
  if (t >= 0.32 && t < 0.84) {
    const p = easeInOutCubic(seg(t, 0.32, 0.84));
    ii.heightDelta = lerp(0, -56, p);
    ii.topShift = lerp(0, -12, p);
    ii.spineBend = lerp(0, -6, p);
    ii.footX = lerp(0, 5, p);

    diamondA.x = IDOT_CX - p * 8;
    diamondA.y = lerp(IDOT_CY, 290, p);
    diamondA.rot = lerp(0, -8, p);
    diamondA.scale = lerp(IDOT_SCALE, IDOT_SCALE * 1.07, p);
    diamondA.sx = lerp(1, 1.15, p);
    diamondA.sy = lerp(1, 0.87, p);

    r.tx += lerp(0, 14, p);
    tt.tx += lerp(0, 7, p);
    a.tx += lerp(0, 3, p);
    u.tx += lerp(0, -14, p);
    m.tx += lerp(0, -7, p);

    r.stemLean += lerp(0, 9, p);
    u.leftCapY += lerp(0, 12, p);
    u.leftSplay += lerp(0, -8, p);

    markGroup.tx += lerp(0, 8, p);
    diamondB.x = MARK_CX + lerp(0, 5, p);
  }

  // VAULT (0.84 -> 1.74) — slow high arc scaled to stay inside the top viewport header!
  if (t >= 0.84 && t < 1.74) {
    const v = seg(t, 0.84, 1.74);
    const arcT = gravityArcEase(v, 0.72);
    const [x, y] = quadBezier(IDOT_CX - 8, 290, 1205, -245, MARK_CX, MARK_CY, arcT);
    const [vx, vy] = quadTangent(IDOT_CX - 8, 290, 1205, -245, MARK_CX, MARK_CY, arcT);
    const velAngle = (Math.atan2(vy, vx) * 180) / Math.PI;
    const stretch = Math.min(0.2, (Math.hypot(vx, vy) / 4200) * 0.16);
    const borderPop = Math.sin(v * Math.PI) * 0.09;

    diamondA = {
      x,
      y,
      scale: lerp(IDOT_SCALE, 1.0, easeInOutCubic(v)) * (1 + borderPop),
      sx: 1 + stretch,
      sy: 1 - stretch * 0.58,
      rot: lerp(-8, 270, easeInOutCubic(v)),
      velAngle,
    };

    const proxR = proximityWeight(x, LETTER_X.r, 250);
    const proxT = proximityWeight(x, LETTER_X.t, 270);
    const proxA = proximityWeight(x, LETTER_X.a, 280);

    r.armRot += proxR * 22;
    r.stemLean += -proxR * 13;
    r.footY += -proxR * 6;

    tt.topStretch += -proxT * 24;
    tt.armRot += proxT * 14;
    tt.mastLean += -proxT * 11;

    a.bowlDip += proxA * 14;
    a.crownLean += -proxA * 14;
    a.legX += proxA * 12;

    const brace = smoothstep(0.66, 1.0, v);
    diamondB.x = MARK_CX + 5 + brace * 10;
    diamondB.y = MARK_CY + brace * 12;
    diamondB.scale = lerp(1.0, 0.91, brace);
  } else if (t >= 1.74) {
    diamondA.x = MARK_CX;
    diamondA.y = MARK_CY;
    diamondA.scale = 1.0;
    diamondA.rot = 270;
    const dtDock = t - 1.74;
    if (dtDock < 0.5) {
      const sq = dampedWave(dtDock, 3.6, 8.2) * 0.18;
      diamondA.sx = 1 + sq;
      diamondA.sy = 1 - sq * 0.78;
    }
  }

  // `i` release & live kerning spring
  if (t >= 0.84 && t < 1.92) {
    const dt = t - 0.84;
    const rel = 1 - easeOutQuart(Math.min(1, dt / 0.18));
    ii.heightDelta += -56 * rel + dampedImpulse(dt, 2.5, 6.2) * 68;
    ii.topShift += -12 * rel + dampedImpulse(dt, 2.3, 6.4) * 12;
    ii.spineBend += -6 * rel - dampedWave(dt, 2.5, 6.4) * 12;
    ii.footX += 5 * rel - dampedImpulse(dt, 2.2, 6.6) * 6;
    ii.ty += -Math.max(0, dampedImpulse(dt, 2.2, 7.0)) * 20;

    r.tx += 14 * rel - dampedImpulse(dt, 2.1, 6.0) * 12;
    tt.tx += 7 * rel - dampedImpulse(Math.max(0, dt - 0.04), 2.0, 6.2) * 8;
    a.tx += 3 * rel - dampedImpulse(Math.max(0, dt - 0.08), 1.9, 6.4) * 5;
    u.tx += -14 * rel + dampedImpulse(dt, 2.1, 6.0) * 16;
    m.tx += -7 * rel + dampedImpulse(Math.max(0, dt - 0.06), 2.0, 6.0) * 14;
  }

  // Outward ripple on `u -> m` with staggered follow-through
  if (t >= 0.86 && t < 1.78) {
    const wu = dampedImpulse(t - 0.86, 2.2, 6.0);
    const wuArm = dampedImpulse(Math.max(0, t - 0.895), 2.2, 6.0);
    u.bowlSag += Math.max(0, wu) * 12;
    u.leftCapY += -Math.max(0, wuArm) * 18;
    u.rightCapY += wuArm * 12;
    u.bowlShiftX += wu * 12;
  }
  if (t >= 1.0 && t < 1.88) {
    const w1 = dampedImpulse(t - 1.0, 2.1, 6.2);
    const w2 = dampedImpulse(Math.max(0, t - 1.095), 2.1, 6.2);
    const w3 = dampedImpulse(Math.max(0, t - 1.19), 2.0, 6.0);
    m.leg1Y += -Math.max(0, w1) * 20;
    m.leg1X += w1 * 10;
    m.leg2Y += -Math.max(0, w2) * 22;
    m.leg2X += w2 * 8;
    m.leg3Y += -Math.max(0, w3) * 20;
    m.leg3X += w3 * 12;
  }

  // Asymmetric mechanical 4-petal iris
  for (let idx = 0; idx < 4; idx++) {
    const isRightJaw = idx === 0 || idx === 1;
    const openStart = isRightJaw ? 1.08 : 1.28;
    const maxOpen = isRightJaw ? 112 : 56;
    let spread = 0;
    let twist = 0;
    let scale = 1;

    if (t >= openStart && t < 1.74) {
      const p = easeInOutCubic(seg(t, openStart, 1.74));
      spread = lerp(0, maxOpen, p);
      twist = lerp(0, isRightJaw ? -14 : 7, p);
      scale = lerp(1, isRightJaw ? 1.04 : 1.02, p);
    } else if (t >= 1.74) {
      const d = Math.max(0, t - 1.74 - (isRightJaw ? 0 : 0.028));
      spread = Math.max(-14, dampedWave(d, 2.7, 6.5) * (isRightJaw ? 96 : 62));
      twist = dampedImpulse(d, 2.6, 6.8) * (isRightJaw ? 15 : -9);
      scale = 1 + dampedWave(d, 2.6, 7.2) * 0.04;
    }

    if (t >= 3.06 && t < 3.58) {
      const ex = Math.sin(seg(t, 3.06, 3.58) * Math.PI);
      spread += ex * (isRightJaw ? 10 : 6);
    }

    petals[idx] = { spread, twist, scale };
  }

  // Mark group recoil on dock
  if (t >= 1.74 && t < 2.38) {
    const dt = t - 1.74;
    const kick = dampedWave(dt, 2.6, 6.8);
    markGroup.tx += -kick * 22;
    markGroup.ty += Math.max(0, kick) * 11;
    markGroup.rot += dampedImpulse(dt, 2.5, 6.6) * -6.5;
    markGroup.scale = 1 + dampedWave(dt, 2.8, 7.2) * 0.05;
  }

  // PINBALL HANDOFF (1.74 -> 2.10)
  if (t >= 1.74 && t < 1.79) {
    diamondB.x = MARK_CX + 30;
    diamondB.y = MARK_CY + 22;
    diamondB.scale = 0.94;
    diamondB.sx = 1.2;
    diamondB.sy = 0.82;
    diamondB.rot = 16;
  } else if (t >= 1.79 && t < 2.06) {
    const v = seg(t, 1.79, 2.06);
    const arcT = easeOutCubic(v) * 0.52 + v * 0.48;
    const [x, y] = quadBezier(MARK_CX + 30, MARK_CY + 22, 990, 560, 1496, 108, arcT);
    const [vx, vy] = quadTangent(MARK_CX + 30, MARK_CY + 22, 990, 560, 1496, 108, arcT);
    const stretch = Math.min(0.24, (Math.hypot(vx, vy) / 4200) * 0.2);

    diamondB = {
      x,
      y,
      scale: lerp(1.0, 0.84, v),
      sx: 1 + stretch,
      sy: 1 - stretch * 0.54,
      rot: lerp(0, 180, easeOutCubic(v)),
      velAngle: (Math.atan2(vy, vx) * 180) / Math.PI,
    };
  }

  // Percussive rightward pulse (`a -> r -> i -> u -> m`)
  if (t >= 1.79 && t < 2.65) {
    const dtA = t - 1.79;
    const wA = dampedImpulse(dtA, 2.5, 6.0);
    const wALeg = dampedImpulse(Math.max(0, dtA - 0.04), 2.5, 6.0);
    a.tx += wA * 14;
    a.crownLean += wA * 22;
    a.legX += wALeg * 26;
    a.legY += -Math.max(0, wALeg) * 20;
  }
  if (t >= 1.97 && t < 2.75) {
    const dtR = t - 1.97;
    const wR = dampedImpulse(dtR, 2.45, 6.2);
    const wRArm = dampedImpulse(Math.max(0, dtR - 0.045), 2.45, 6.2);
    r.tx += wR * 10;
    r.stemLean += wR * 16;
    r.armRot += -wRArm * 15;
    r.footX += wR * 12;
  }
  if (t >= 2.06 && t < 2.7) {
    const wI = dampedImpulse(t - 2.06, 2.45, 6.4);
    ii.spineBend += wI * 12;
    ii.topShift += wI * 10;
  }
  if (t >= 2.15 && t < 2.8) {
    const dtU = t - 2.15;
    const wU = dampedImpulse(dtU, 2.35, 6.2);
    const wUArm = dampedImpulse(Math.max(0, dtU - 0.035), 2.35, 6.2);
    u.tx += wU * 10;
    u.bowlShiftX += wU * 14;
    u.leftCapY += -wUArm * 16;
    u.rightCapY += wUArm * 14;
  }
  if (t >= 2.24 && t < 2.95) {
    const w1 = dampedImpulse(t - 2.24, 2.25, 6.0);
    const w2 = dampedImpulse(Math.max(0, t - 2.335), 2.25, 6.0);
    const w3 = dampedImpulse(Math.max(0, t - 2.43), 2.15, 5.8);
    m.tx += w1 * 8;
    m.leg1Y += -Math.max(0, w1) * 22;
    m.leg2Y += -Math.max(0, w2) * 26;
    m.leg3Y += -Math.max(0, w3) * 24;
    m.leg3X += w3 * 12;
  }

  // RETURN (2.06 -> 2.68) — snappy return scaled to clear the header cleanly
  if (t >= 2.06 && t < 2.1) {
    diamondB.x = 1496;
    diamondB.y = 112;
    diamondB.scale = 0.87;
    diamondB.sx = 1.22;
    diamondB.sy = 0.8;
    diamondB.rot = 180;
  } else if (t >= 2.1 && t < 2.68) {
    const v = seg(t, 2.1, 2.68);
    const arcT = gravityArcEase(v, 0.52);
    const [x, y] = quadBezier(1496, 114, 1775, -165, IDOT_CX, IDOT_CY, arcT);
    const [vx, vy] = quadTangent(1496, 114, 1775, -165, IDOT_CX, IDOT_CY, arcT);
    const stretch = Math.min(0.2, (Math.hypot(vx, vy) / 3600) * 0.16);
    const pop = Math.sin(v * Math.PI) * 0.06;

    diamondB = {
      x,
      y,
      scale: lerp(0.84, IDOT_SCALE, easeInOutCubic(v)) * (1 + pop),
      sx: 1 + stretch,
      sy: 1 - stretch * 0.56,
      rot: lerp(180, 540, easeInOutCubic(v)),
      velAngle: (Math.atan2(vy, vx) * 180) / Math.PI,
    };

    const proxR = proximityWeight(x, LETTER_X.r, 220);
    r.armRot += proxR * 16;
    r.stemLean += -proxR * 9;

    const prep = smoothstep(0.66, 1.0, v);
    ii.heightDelta += -prep * 20;
  }

  // `t` lever rebound with staggered follow-through (`mast -> arm -> tail`)
  if (t >= 2.04 && t < 3.15) {
    const dtMast = Math.max(0, t - 2.04);
    const dtArm = Math.max(0, t - 2.07);
    const dtTail = Math.max(0, t - 2.095);
    const wMast = dampedWave(dtMast, 2.7, 5.8);
    const wArm = dampedWave(dtArm, 2.6, 5.5);
    const iTail = dampedImpulse(dtTail, 2.4, 5.8);
    tt.topStretch += -wMast * 34;
    tt.mastLean += -dampedImpulse(dtMast, 2.5, 6.0) * 14;
    tt.armRot += wArm * 26;
    tt.tailX += iTail * 18;
    tt.tailY += -Math.max(0, iTail) * 18;
  }

  // SETTLE (2.68 -> 3.76) — firm ceramic catch & signature graceful 3-leg `m` wave
  if (t >= 2.68) {
    const dtC = t - 2.68;
    const hWave = dampedWave(dtC, 2.7, 6.0);
    ii.heightDelta += -hWave * 58;
    ii.spineBend += dampedImpulse(dtC, 2.5, 6.2) * 15;
    ii.topShift += -dampedImpulse(dtC, 2.3, 6.4) * 10;

    const settleDot = dampedWave(dtC, 3.6, 7.4);
    diamondB.x = IDOT_CX;
    diamondB.y = IDOT_CY + Math.max(0, settleDot) * 76;
    diamondB.scale = IDOT_SCALE;
    diamondB.rot = 540 + dampedImpulse(dtC, 2.7, 7.0) * 12;
    diamondB.sx = 1 + settleDot * 0.2;
    diamondB.sy = 1 - settleDot * 0.16;

    const dtU = Math.max(0, t - 2.75);
    if (dtU > 0) {
      const wUBase = dampedImpulse(dtU, 2.25, 5.8);
      const wULeft = dampedImpulse(Math.max(0, dtU - 0.035), 2.25, 5.8);
      const wURight = dampedImpulse(Math.max(0, dtU - 0.06), 2.25, 5.8);
      u.tx += wUBase * 12;
      u.bowlSag += Math.max(0, wUBase) * 26;
      u.bowlShiftX += wUBase * 12;
      u.leftCapY += -wULeft * 24;
      u.leftSplay += wULeft * 14;
      u.rightCapY += wURight * 22;
      u.rightSplay += wURight * 18;
    }

    const dtM1 = Math.max(0, t - 2.84);
    if (dtM1 > 0) {
      const wm1 = dampedImpulse(dtM1, 2.1, 5.5);
      m.tx += wm1 * 10;
      m.leg1Y += -Math.max(0, wm1) * 42;
      m.leg1X += -wm1 * 12;
    }
    const dtM2 = Math.max(0, t - 2.94);
    if (dtM2 > 0) {
      const wm2 = dampedImpulse(dtM2, 2.1, 5.5);
      m.leg2Y += -Math.max(0, wm2) * 52;
      m.leg2X += wm2 * 8;
    }
    const dtM3 = Math.max(0, t - 3.04);
    if (dtM3 > 0) {
      const wm3 = dampedImpulse(dtM3, 2.0, 5.2);
      m.leg3Y += -Math.max(0, wm3) * 48;
      m.leg3X += wm3 * 24;
    }

    const dtR = Math.max(0, t - 2.75);
    if (dtR > 0) {
      const wR = dampedImpulse(dtR, 2.25, 6.0);
      const wRArm = dampedImpulse(Math.max(0, dtR - 0.045), 2.25, 6.0);
      r.tx += -wR * 10;
      r.stemLean += -wR * 16;
      r.footX += -wR * 12;
      r.armRot += wRArm * 18;
    }
    const dtT = Math.max(0, t - 2.86);
    if (dtT > 0) {
      const wT = dampedImpulse(dtT, 2.2, 6.2);
      const wTTail = dampedImpulse(Math.max(0, dtT - 0.045), 2.2, 6.2);
      tt.tx += -wT * 7;
      tt.armRot += wT * 12;
      tt.tailX += -wTTail * 14;
      tt.tailY += -Math.max(0, wTTail) * 14;
    }
    const dtA = Math.max(0, t - 2.97);
    if (dtA > 0) {
      const wA = dampedImpulse(dtA, 2.1, 6.4);
      const wALeg = dampedImpulse(Math.max(0, dtA - 0.04), 2.1, 6.4);
      a.tx += -wA * 5;
      a.crownLean += -wA * 12;
      a.legX += -wALeg * 18;
    }
  }

  // Architectural safety clamps
  a.crownLean = clamp(a.crownLean, -20, 24);
  a.bowlDip = clamp(a.bowlDip, -10, 20);
  a.legX = clamp(a.legX, -20, 28);
  a.legY = clamp(a.legY, -24, 8);
  tt.mastLean = clamp(tt.mastLean, -18, 22);
  tt.topStretch = clamp(tt.topStretch, -34, 22);
  tt.armRot = clamp(tt.armRot, -16, 26);
  tt.tailX = clamp(tt.tailX, -14, 22);
  tt.tailY = clamp(tt.tailY, -20, 8);
  r.stemLean = clamp(r.stemLean, -20, 22);
  r.footX = clamp(r.footX, -14, 18);
  r.footY = clamp(r.footY, -20, 8);
  r.armRot = clamp(r.armRot, -12, 24);
  ii.heightDelta = clamp(ii.heightDelta, -60, 56);
  ii.spineBend = clamp(ii.spineBend, -16, 16);
  ii.topShift = clamp(ii.topShift, -16, 16);
  ii.footX = clamp(ii.footX, -8, 8);
  u.leftCapY = clamp(u.leftCapY, -26, 28);
  u.rightCapY = clamp(u.rightCapY, -24, 24);
  u.leftSplay = clamp(u.leftSplay, -18, 18);
  u.rightSplay = clamp(u.rightSplay, -18, 18);
  u.bowlSag = clamp(u.bowlSag, -14, 28);
  u.bowlShiftX = clamp(u.bowlShiftX, -16, 16);
  m.leg1Y = clamp(m.leg1Y, -50, 8);
  m.leg2Y = clamp(m.leg2Y, -56, 8);
  m.leg3Y = clamp(m.leg3Y, -52, 8);
  m.leg1X = clamp(m.leg1X, -18, 20);
  m.leg2X = clamp(m.leg2X, -14, 14);
  m.leg3X = clamp(m.leg3X, -18, 26);
  m.upperLean = clamp(m.upperLean, -16, 16);

  // Crisp final deceleration directly to zero (3.48 -> 3.76)
  const damp =
    t >= 3.48 && t < 3.76 ? 1 - easeInOutCubic(seg(t, 3.48, 3.76)) : t >= 3.76 ? 0 : 1;
  if (damp < 1) {
    a.tx *= damp; a.bowlDip *= damp; a.crownLean *= damp; a.legX *= damp; a.legY *= damp;
    tt.tx *= damp; tt.mastLean *= damp; tt.topStretch *= damp; tt.armRot *= damp; tt.tailX *= damp; tt.tailY *= damp;
    r.tx *= damp; r.stemLean *= damp; r.footX *= damp; r.footY *= damp; r.armRot *= damp;
    ii.ty *= damp; ii.heightDelta *= damp; ii.spineBend *= damp; ii.topShift *= damp; ii.footX *= damp;
    u.tx *= damp; u.leftCapY *= damp; u.leftSplay *= damp; u.rightCapY *= damp; u.rightSplay *= damp; u.bowlSag *= damp; u.bowlShiftX *= damp;
    m.tx *= damp; m.leg1X *= damp; m.leg1Y *= damp; m.leg2X *= damp; m.leg2Y *= damp; m.leg3X *= damp; m.leg3Y *= damp; m.upperLean *= damp;
  }

  if (t >= 3.76) {
    diamondB.x = IDOT_CX;
    diamondB.y = IDOT_CY;
    diamondB.scale = IDOT_SCALE;
    diamondB.rot = 540;
    diamondB.sx = 1;
    diamondB.sy = 1;
    diamondA.x = MARK_CX;
    diamondA.y = MARK_CY;
    diamondA.scale = 1;
    diamondA.rot = 270;
    diamondA.sx = 1;
    diamondA.sy = 1;
    markGroup.tx = 0;
    markGroup.ty = 0;
    markGroup.rot = 0;
    markGroup.scale = 1;
    for (let idx = 0; idx < 4; idx++) {
      petals[idx] = { spread: 0, twist: 0, scale: 1 };
    }
  }

  return { a, t: tt, r, i: ii, u, m, markGroup, petals, diamondA, diamondB };
}

function buildDiamondTransform(d: DiamondPose): string {
  const hasStretch = Math.abs(d.sx - 1) > 0.004 || Math.abs(d.sy - 1) > 0.004;
  if (hasStretch) {
    return (
      `translate(${d.x.toFixed(2)} ${d.y.toFixed(2)}) ` +
      `rotate(${d.velAngle.toFixed(2)}) ` +
      `scale(${d.sx.toFixed(4)} ${d.sy.toFixed(4)}) ` +
      `rotate(${(-d.velAngle + d.rot).toFixed(2)}) ` +
      `scale(${d.scale.toFixed(4)})`
    );
  }
  return (
    `translate(${d.x.toFixed(2)} ${d.y.toFixed(2)}) ` +
    `rotate(${d.rot.toFixed(2)}) ` +
    `scale(${(d.scale * d.sx).toFixed(4)} ${(d.scale * d.sy).toFixed(4)})`
  );
}

function isTypingKey(e: KeyboardEvent): boolean {
  if (e.metaKey || e.ctrlKey || e.altKey) return false;
  if (e.key.length === 1) return true;
  return e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Enter' || e.key === ' ';
}

export interface AtriumInteractiveLogoProps {
  height: number;
  /** Optional step/state key that also triggers one clean play when changed */
  triggerKey?: string | number;
  isReducedMotion?: boolean;
  className?: string;
}

/**
 * Interactive top-center Atrium horizontal lockup (Version 6 Precision Rhythm).
 * Rests completely still on exact official Atrium v1.0 geometry. Plays one smooth
 * signature exchange whenever the user clicks, types, or advances an onboarding step,
 * with zero running rAF loop while idle and compact top-margin clearance.
 */
export const AtriumInteractiveLogo: React.FC<AtriumInteractiveLogoProps> = ({
  height,
  triggerKey,
  isReducedMotion = false,
  className = '',
}) => {
  const spec = LOCKUP_METRICS.horizontal;
  const width = (height * spec.width) / spec.height;

  const svgRef = useRef<SVGSVGElement | null>(null);
  const markGroupRef = useRef<SVGGElement | null>(null);
  const petalRefs = useRef<(SVGPathElement | null)[]>([]);
  const letterRefs = useRef<Partial<Record<LetterKey, SVGPathElement | null>>>({});
  const diamondARef = useRef<SVGPathElement | null>(null);
  const diamondBRef = useRef<SVGPathElement | null>(null);

  const rafIdRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false);
  const timeRef = useRef<number>(0);
  const lastTsRef = useRef<number>(0);
  const prevTriggerKeyRef = useRef<string | number | undefined>(triggerKey);

  const applyFrame = useCallback((rawT: number) => {
    const f = evaluateFrame(rawT);

    if (markGroupRef.current) {
      markGroupRef.current.setAttribute(
        'transform',
        `translate(${(MARK_CX + f.markGroup.tx).toFixed(2)} ${(MARK_CY + f.markGroup.ty).toFixed(2)}) ` +
          `rotate(${f.markGroup.rot.toFixed(2)}) ` +
          `scale(${f.markGroup.scale.toFixed(4)})`
      );
    }

    PETAL_DIRS.forEach(([dx, dy], idx) => {
      const el = petalRefs.current[idx];
      if (!el) return;
      const p = f.petals[idx];
      el.setAttribute(
        'transform',
        `translate(${(dx * p.spread).toFixed(2)} ${(dy * p.spread).toFixed(2)}) ` +
          `rotate(${p.twist.toFixed(2)}) ` +
          `scale(${p.scale.toFixed(4)})`
      );
    });

    const aEl = letterRefs.current.a;
    if (aEl) {
      const eps = maxAbs([f.a.tx, f.a.bowlDip, f.a.crownLean, f.a.legX, f.a.legY]);
      aEl.setAttribute(
        'd',
        eps < 0.08
          ? WORDMARK_LETTERS.a
          : deformPath(PARSED_LETTERS.a, (x, y, out) => applyADeform(x, y, f.a, out))
      );
    }

    const tEl = letterRefs.current.t;
    if (tEl) {
      const eps = maxAbs([f.t.tx, f.t.mastLean, f.t.topStretch, f.t.armRot, f.t.tailX, f.t.tailY]);
      tEl.setAttribute(
        'd',
        eps < 0.08
          ? WORDMARK_LETTERS.t
          : deformPath(PARSED_LETTERS.t, (x, y, out) => applyTDeform(x, y, f.t, out))
      );
    }

    const rEl = letterRefs.current.r;
    if (rEl) {
      const eps = maxAbs([f.r.tx, f.r.stemLean, f.r.footX, f.r.footY, f.r.armRot]);
      rEl.setAttribute(
        'd',
        eps < 0.08
          ? WORDMARK_LETTERS.r
          : deformPath(PARSED_LETTERS.r, (x, y, out) => applyRDeform(x, y, f.r, out))
      );
    }

    const iEl = letterRefs.current.i;
    if (iEl) {
      const eps = maxAbs([f.i.ty, f.i.heightDelta, f.i.spineBend, f.i.topShift, f.i.footX]);
      iEl.setAttribute(
        'd',
        eps < 0.08
          ? WORDMARK_LETTERS.i
          : deformPath(PARSED_LETTERS.i, (x, y, out) => applyIDeform(x, y, f.i, out))
      );
    }

    const uEl = letterRefs.current.u;
    if (uEl) {
      const eps = maxAbs([
        f.u.tx,
        f.u.leftCapY,
        f.u.leftSplay,
        f.u.rightCapY,
        f.u.rightSplay,
        f.u.bowlSag,
        f.u.bowlShiftX,
      ]);
      uEl.setAttribute(
        'd',
        eps < 0.08
          ? WORDMARK_LETTERS.u
          : deformPath(PARSED_LETTERS.u, (x, y, out) => applyUDeform(x, y, f.u, out))
      );
    }

    const mEl = letterRefs.current.m;
    if (mEl) {
      const eps = maxAbs([
        f.m.tx,
        f.m.leg1X,
        f.m.leg1Y,
        f.m.leg2X,
        f.m.leg2Y,
        f.m.leg3X,
        f.m.leg3Y,
        f.m.upperLean,
      ]);
      mEl.setAttribute(
        'd',
        eps < 0.08
          ? WORDMARK_LETTERS.m
          : deformPath(PARSED_LETTERS.m, (x, y, out) => applyMDeform(x, y, f.m, out))
      );
    }

    if (diamondARef.current) {
      diamondARef.current.setAttribute('transform', buildDiamondTransform(f.diamondA));
    }
    if (diamondBRef.current) {
      diamondBRef.current.setAttribute('transform', buildDiamondTransform(f.diamondB));
    }
  }, []);

  const triggerPlay = useCallback(() => {
    if (isReducedMotion) return;
    if (typeof document !== 'undefined' && document.documentElement.dataset.atrMotion === 'off') {
      return;
    }
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    // Skip hidden responsive twin (desktop vs mobile) so only one visible SVG runs
    const svg = svgRef.current;
    if (!svg || svg.getClientRects().length === 0) return;

    // Do not interrupt/stutter an active run when typing rapid characters
    if (isPlayingRef.current) return;

    isPlayingRef.current = true;
    timeRef.current = PLAY_START_TIME;
    lastTsRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTsRef.current) / 1000));
      lastTsRef.current = now;
      timeRef.current += dt;

      if (timeRef.current >= PLAY_END_TIME) {
        applyFrame(0);
        isPlayingRef.current = false;
        rafIdRef.current = 0;
        return;
      }

      applyFrame(timeRef.current);
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [applyFrame, isReducedMotion]);

  // Trigger on onboarding step changes
  useEffect(() => {
    if (prevTriggerKeyRef.current !== triggerKey) {
      prevTriggerKeyRef.current = triggerKey;
      if (triggerKey !== undefined) {
        triggerPlay();
      }
    }
  }, [triggerKey, triggerPlay]);

  // Global click & typing triggers on Login / Sign-In / Onboarding screens
  useEffect(() => {
    if (isReducedMotion) return;

    const handlePointerDown = () => {
      triggerPlay();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTypingKey(e)) {
        triggerPlay();
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true, capture: true });
    window.addEventListener('keydown', handleKeyDown, { passive: true, capture: true });

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('keydown', handleKeyDown, true);
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
      isPlayingRef.current = false;
    };
  }, [isReducedMotion, triggerPlay]);

  return (
    <svg
      ref={svgRef}
      role="img"
      aria-label="Atrium"
      data-icon-role="logo"
      data-logo-variant="horizontal"
      viewBox={spec.viewBox}
      width={width}
      height={height}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`block shrink-0 select-none overflow-visible ${className}`}
    >
      {/* 4-Petal Asymmetric Mechanical Mark Iris */}
      <g ref={markGroupRef} transform={`translate(${MARK_CX} ${MARK_CY})`}>
        {MARK_PETALS.map((d, idx) => (
          <path
            key={idx}
            ref={(el) => {
              petalRefs.current[idx] = el;
            }}
            d={d}
            fill="var(--ob-text-heading, #141414)"
          />
        ))}
      </g>

      {/* Wordmark Letters */}
      <g>
        {WORDMARK_ORDER.map((ch) => (
          <path
            key={ch}
            ref={(el) => {
              letterRefs.current[ch] = el;
            }}
            d={WORDMARK_LETTERS[ch]}
            fill="var(--ob-text-heading, #141414)"
          />
        ))}
      </g>

      {/* Solid Orange Diamond B (mark heart -> pinball tap on t -> lands on i) */}
      <path
        ref={diamondBRef}
        d={MARK_DIAMOND}
        fill={BRAND_COLORS.orange}
        transform={`translate(${MARK_CX} ${MARK_CY}) scale(1)`}
      />

      {/* Solid Orange Diamond A (i dot -> vaults over wordmark -> locks into mark) */}
      <path
        ref={diamondARef}
        d={MARK_DIAMOND}
        fill={BRAND_COLORS.orange}
        transform={`translate(${IDOT_CX} ${IDOT_CY}) scale(${IDOT_SCALE})`}
      />
    </svg>
  );
};
