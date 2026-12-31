import type { BusinessCategory } from '../../types/index';
import { CATEGORY_SHOWCASE_META } from './categoryShowcaseAssets';

/**
 * Deterministic 16-category ordering packed into the 4x4 WebGL texture atlas.
 * All 16 images are Vite-bundled ES imports (zero CORS taint, fast decode).
 */
export const SPHERE_CATEGORIES: ReadonlyArray<BusinessCategory> = [
  'pos_inventory',
  'appointment_service',
  'medical_clinic',
  'construction_contractor',
  'freelance_solo',
  'membership_session',
  'auto_garage',
  'trading_commercial',
  'project_milestone',
  'education_cohort',
  'legal_accounting',
  'real_estate',
  'logistics_delivery',
  'manufacturing_production',
  'rental_booking',
  'agriculture_farming',
];

const CATEGORY_TO_SLOT = new Map<BusinessCategory, number>(
  SPHERE_CATEGORIES.map((cat, idx) => [cat, idx])
);

export function getCategorySlotIndex(cat?: BusinessCategory | null): number {
  if (!cat) return 0;
  return CATEGORY_TO_SLOT.get(cat) ?? 0;
}

export const SLIDE_COUNT = 6;
export const SLIDE_STEP_RAD = (Math.PI * 2) / SLIDE_COUNT;

const ATLAS_GRID = 4;
const ATLAS_CELL_PX = 256;
const ATLAS_SIZE_PX = ATLAS_GRID * ATLAS_CELL_PX; // 1024x1024 power-of-two

export interface PhotoSphereRenderParams {
  /** Combined rolling + focus longitude angle in radians. */
  thetaRad: number;
  /** Subtle vertical pitch tilt in radians (small, e.g. 0.08–0.16). */
  pitchRad?: number;
  /** 0..1 overall sphere opacity (used when fading out if needed). */
  photoMix: number;
  /** Fixed 6-slot carousel ring mapping equatorial front slides [0..5] to 16-slot atlas indices. */
  ringSlots: readonly number[];
  /** Target logical diameter (CSS px). Canvas pixel size respects clamped DPR. */
  sizePx: number;
}

export interface PhotoSphereRenderer {
  readonly canvas: HTMLCanvasElement;
  readonly isReady: () => boolean;
  readonly render: (params: PhotoSphereRenderParams) => boolean;
  readonly dispose: () => void;
}

function parseObjectPosition(raw?: string): { ox: number; oy: number } {
  if (!raw) return { ox: 0.5, oy: 0.25 };
  const parts = raw.trim().split(/\s+/);
  const parsePart = (tok: string | undefined, fallback: number): number => {
    if (!tok) return fallback;
    if (tok.endsWith('%')) {
      const v = Number.parseFloat(tok);
      return Number.isFinite(v) ? Math.max(0, Math.min(1, v / 100)) : fallback;
    }
    if (tok === 'left' || tok === 'top') return 0;
    if (tok === 'right' || tok === 'bottom') return 1;
    if (tok === 'center') return 0.5;
    return fallback;
  };
  return {
    ox: parsePart(parts[0], 0.5),
    oy: parsePart(parts[1], 0.25),
  };
}

function paintCoverCell(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  slotIdx: number,
  objectPosition?: string
): void {
  const col = slotIdx % ATLAS_GRID;
  const row = Math.floor(slotIdx / ATLAS_GRID);
  const dx = col * ATLAS_CELL_PX;
  const dy = row * ATLAS_CELL_PX;

  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  const { ox, oy } = parseObjectPosition(objectPosition);

  // Neutral dark charcoal safety fill (zero orange bleed)
  ctx.fillStyle = '#1C1B1A';
  ctx.fillRect(dx, dy, ATLAS_CELL_PX, ATLAS_CELL_PX);

  // Aspect-cover source crop matching stacked landscape/portrait print tiles
  const targetAspect = 1.05;
  const imgAspect = iw / ih;
  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;

  if (imgAspect > targetAspect) {
    sw = ih * targetAspect;
    sx = (iw - sw) * ox;
  } else {
    sh = iw / targetAspect;
    sy = (ih - sh) * oy;
  }

  // Leave a tiny 2px inner safety margin inside each atlas cell so linear filtering never bleeds
  const pad = 2;
  ctx.drawImage(
    img,
    sx,
    sy,
    sw,
    sh,
    dx + pad,
    dy + pad,
    ATLAS_CELL_PX - pad * 2,
    ATLAS_CELL_PX - pad * 2
  );
}

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

varying vec2 vUv;
uniform sampler2D uAtlas;
uniform float uTheta;
uniform float uPitch;
uniform float uPhotoMix;
uniform int uRingSlots[6];

const float PI = 3.14159265359;
const float TAU = 6.28318530718;

float roundedBoxSdf(vec2 p, vec2 halfSize, float radius) {
  vec2 q = abs(p) - halfSize + radius;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

vec3 sampleAtlasSlot(int slotIdx, vec2 localUv) {
  vec2 safeUv = clamp(localUv, vec2(0.016), vec2(0.984));
  float fIdx = float(slotIdx);
  float col = mod(fIdx, 4.0);
  float row = floor(fIdx / 4.0);
  vec2 atlasUv = vec2((col + safeUv.x) / 4.0, (row + safeUv.y) / 4.0);
  return texture2D(uAtlas, atlasUv).rgb;
}

vec3 sampleRingSlot(int slideIdx, vec2 localUv) {
  if (slideIdx == 0) return sampleAtlasSlot(uRingSlots[0], localUv);
  if (slideIdx == 1) return sampleAtlasSlot(uRingSlots[1], localUv);
  if (slideIdx == 2) return sampleAtlasSlot(uRingSlots[2], localUv);
  if (slideIdx == 3) return sampleAtlasSlot(uRingSlots[3], localUv);
  if (slideIdx == 4) return sampleAtlasSlot(uRingSlots[4], localUv);
  return sampleAtlasSlot(uRingSlots[5], localUv);
}

// Compute a single overlapping stacked photo print inside a latitude band.
// Returns vec4(color.rgb, coverageAlpha). Also outputs shadowAlpha via out-like param.
vec4 sampleStackedRow(
  float wrappedLon,
  float lat,
  float rowCenterLat,
  float rowHalfH,
  float cols,
  float lonOffset,
  int slotOffset,
  float useRing,
  out float shadowAlpha
) {
  float cellW = TAU / cols;
  float shiftedLon = mod(wrappedLon + lonOffset + cellW * 0.5, TAU);
  float fCol = floor(shiftedLon / cellW);
  int colIdx = int(mod(fCol, cols));
  float uLocal = fract(shiftedLon / cellW);
  float vLocal = (lat - (rowCenterLat - rowHalfH)) / (rowHalfH * 2.0);

  // Subtle alternating hand-stacked tilt per photo print
  float hashSign = mod(fCol + float(slotOffset), 2.0) * 2.0 - 1.0;
  float microRot = 0.045 * hashSign;
  float cr = cos(microRot);
  float sr = sin(microRot);
  vec2 centered = vec2(uLocal - 0.5, vLocal - 0.5);
  vec2 rotP = vec2(centered.x * cr - centered.y * sr, centered.x * sr + centered.y * cr);
  vec2 cardUv = rotP + 0.5;

  // Rounded physical photo print edges — slightly oversized so cards truly stack & overlap
  float sdf = roundedBoxSdf(rotP, vec2(0.515, 0.505), 0.075);
  float alpha = 1.0 - smoothstep(-0.012, 0.012, sdf);

  // Soft crisp contact shadow cast by this stacked print onto the photo beneath it
  shadowAlpha = (1.0 - smoothstep(0.0, 0.115, max(sdf, 0.0))) * 0.42;

  // Subtle matte paper hairline edge where one stacked photo meets another
  float edgeRim = (1.0 - smoothstep(0.0, 0.022, abs(sdf))) * 0.18;

  int rawSlot = int(mod(float(colIdx) + float(slotOffset), 16.0));
  vec3 photo = useRing > 0.5
    ? sampleRingSlot(int(mod(float(colIdx), 6.0)), cardUv)
    : sampleAtlasSlot(rawSlot, cardUv);

  // Whisper crisp edge catch so overlapping stack boundaries read cleanly without any color tint
  photo = mix(photo, vec3(0.95, 0.94, 0.93), edgeRim);
  return vec4(photo, alpha);
}

void main() {
  // Screen-aligned sphere coords: +X right, +Y down (matches Canvas 2D), +Z toward viewer
  vec2 p = vec2(vUv.x * 2.0 - 1.0, (1.0 - vUv.y) * 2.0 - 1.0);
  float r2 = dot(p, p);
  float r = sqrt(r2);

  // Clean anti-aliased sphere silhouette
  float mask = 1.0 - smoothstep(0.985, 1.005, r);
  if (mask <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float nz = sqrt(max(0.0, 1.0 - r2));
  vec3 n = normalize(vec3(p.x, p.y, nz));

  // Subtle camera pitch so polar stacked photos naturally reveal themselves as a complete globe
  float cp = cos(uPitch);
  float sp = sin(uPitch);
  vec3 nr = vec3(
    n.x,
    n.y * cp - n.z * sp,
    n.y * sp + n.z * cp
  );

  float lon = atan(nr.x, nr.z) + uTheta;
  float wrappedLon = mod(mod(lon, TAU) + TAU, TAU);
  float lat = asin(clamp(nr.y, -1.0, 1.0)); // -PI/2 top pole -> +PI/2 bottom pole

  // Base layer: planar-projected polar photos so top and bottom caps are ALWAYS pure crisp images (zero orange, zero pinch)
  float polarAngle = uTheta * 0.65;
  float cpa = cos(polarAngle);
  float spa = sin(polarAngle);
  vec2 polePlane = vec2(nr.x * cpa - nr.z * spa, nr.x * spa + nr.z * cpa);
  vec2 poleUv = polePlane * 0.72 + 0.5;
  vec3 basePoleColor = nr.y < 0.0
    ? sampleAtlasSlot(12, poleUv)
    : sampleAtlasSlot(15, poleUv);

  // Accumulate 5 tightly overlapping stacked rows of photos wrapping pole-to-pole in painter's order.
  // Outer/back rows sit underneath; middle equatorial hero row sits cleanly on top so selected category faces forward.
  vec3 col = basePoleColor;
  float sh = 0.0;

  // Row 0: Upper polar ring (5 staggered photos)
  vec4 r0 = sampleStackedRow(wrappedLon, lat, -0.98, 0.34, 5.0, 0.62, 11, 0.0, sh);
  col = mix(col, col * (1.0 - sh), (1.0 - r0.a));
  col = mix(col, r0.rgb, r0.a);

  // Row 4: Lower polar ring (5 staggered photos)
  vec4 r4 = sampleStackedRow(wrappedLon, lat, 0.98, 0.34, 5.0, 2.15, 7, 0.0, sh);
  col = mix(col, col * (1.0 - sh), (1.0 - r4.a));
  col = mix(col, r4.rgb, r4.a);

  // Row 1: Upper mid ring (6 brick-offset photos)
  vec4 r1 = sampleStackedRow(wrappedLon, lat, -0.50, 0.33, 6.0, PI / 6.0, 3, 0.0, sh);
  col = mix(col, col * (1.0 - sh), (1.0 - r1.a));
  col = mix(col, r1.rgb, r1.a);

  // Row 3: Lower mid ring (6 brick-offset photos)
  vec4 r3 = sampleStackedRow(wrappedLon, lat, 0.50, 0.33, 6.0, PI / 6.0, 9, 0.0, sh);
  col = mix(col, col * (1.0 - sh), (1.0 - r3.a));
  col = mix(col, r3.rgb, r3.a);

  // Row 2: Equatorial hero ring (6 stacked prints driven by activeCategory ringSlots, layered proudly on top!)
  vec4 r2Row = sampleStackedRow(wrappedLon, lat, 0.0, 0.34, 6.0, 0.0, 0, 1.0, sh);
  col = mix(col, col * (1.0 - sh), (1.0 - r2Row.a));
  col = mix(col, r2Row.rgb, r2Row.a);

  // Pure neutral studio 3D lighting — ZERO orange, ZERO vermilion wash, ZERO red tint
  vec3 L = normalize(vec3(0.62, 0.34, 0.71));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);

  // Soft wrapped diffuse so photos keep rich natural color while reading unmistakably spherical
  float ndl = dot(n, L);
  float wrapDiff = clamp((ndl + 0.56) / 1.56, 0.0, 1.0);
  float shadowRamp = smoothstep(0.0, 1.0, wrapDiff);

  // Neutral dark charcoal occlusion on the unlit limb
  vec3 neutralShadow = col * vec3(0.28, 0.28, 0.30);
  vec3 midLit = mix(neutralShadow, col, mix(0.22, 1.02, shadowRamp));

  // Subtle pure white satin sheen highlight matching the room lamp
  float specBroad = pow(max(0.0, dot(n, H)), 18.0) * 0.16;
  float specTight = pow(max(0.0, dot(n, H)), 56.0) * 0.12;
  vec3 lit = midLit + vec3(1.0) * (specBroad + specTight);

  // Quiet neutral edge darkening + directional glass rim that fades out at the bottom pole so ball never looks floating
  float fresnel = pow(clamp(1.0 - nz, 0.0, 1.0), 3.0);
  float bottomMask = smoothstep(0.18, 0.92, n.y);
  lit = mix(lit, lit * 0.56, fresnel * 0.48);
  lit += vec3(0.95, 0.95, 0.97) * pow(clamp(1.0 - nz, 0.0, 1.0), 4.2) * 0.22 * (1.0 - bottomMask * 0.88);
  // Subtle underside occlusion hugging the bottom curvature
  lit *= mix(1.0, 0.82, bottomMask * 0.85);

  lit = clamp(lit, 0.0, 1.0);
  float outAlpha = mask * clamp(uPhotoMix, 0.0, 1.0);
  gl_FragColor = vec4(lit * outAlpha, outAlpha);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createPhotoSphereRenderer(initialLogicalSizePx = 240): PhotoSphereRenderer | null {
  if (typeof document === 'undefined' || typeof window === 'undefined') return null;

  const canvas = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const px = Math.max(128, Math.round(initialLogicalSizePx * dpr));
  canvas.width = px;
  canvas.height = px;

  let gl: WebGLRenderingContext | null = null;
  try {
    gl =
      canvas.getContext('webgl', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: true,
        depth: false,
        stencil: false,
        powerPreference: 'default',
      }) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
  } catch {
    return null;
  }
  if (!gl) return null;

  const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vert || !frag) {
    if (vert) gl.deleteShader(vert);
    if (frag) gl.deleteShader(frag);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }

  gl.useProgram(program);

  // Fullscreen quad
  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );
  const aPosLoc = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPosLoc);
  gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

  // Uniform locations
  const uAtlasLoc = gl.getUniformLocation(program, 'uAtlas');
  const uThetaLoc = gl.getUniformLocation(program, 'uTheta');
  const uPitchLoc = gl.getUniformLocation(program, 'uPitch');
  const uPhotoMixLoc = gl.getUniformLocation(program, 'uPhotoMix');
  const uRingSlotsLoc = gl.getUniformLocation(program, 'uRingSlots');

  // Offscreen 4x4 atlas canvas initialized with neutral dark charcoal (zero orange)
  const atlasCanvas = document.createElement('canvas');
  atlasCanvas.width = ATLAS_SIZE_PX;
  atlasCanvas.height = ATLAS_SIZE_PX;
  const atlasCtx = atlasCanvas.getContext('2d');
  if (atlasCtx) {
    atlasCtx.fillStyle = '#1C1B1A';
    atlasCtx.fillRect(0, 0, ATLAS_SIZE_PX, ATLAS_SIZE_PX);
  }

  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1i(uAtlasLoc, 0);

  let disposed = false;
  let contextLost = false;
  let loadedCount = 0;
  let uploadScheduled = false;
  const ringBuffer = new Int32Array(SLIDE_COUNT);

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
  };
  const handleContextRestored = () => {
    contextLost = false;
    if (atlasCtx && !disposed && gl && texture) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
  };
  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);

  const scheduleAtlasUpload = () => {
    if (disposed || contextLost || uploadScheduled || !gl || !texture) return;
    uploadScheduled = true;
    const flush = () => {
      uploadScheduled = false;
      if (disposed || contextLost || !gl || !texture) return;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    };
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(flush);
    } else {
      window.setTimeout(flush, 16);
    }
  };

  // Load all 16 Vite-bundled WebP hero photos into the 4x4 atlas
  SPHERE_CATEGORIES.forEach((cat, slotIdx) => {
    const meta = CATEGORY_SHOWCASE_META[cat];
    if (!meta?.imageUrl) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = meta.imageUrl;

    const commit = () => {
      if (disposed || !atlasCtx) return;
      paintCoverCell(atlasCtx, img, slotIdx, meta.objectPosition);
      loadedCount++;
      scheduleAtlasUpload();
    };

    if (typeof img.decode === 'function') {
      img
        .decode()
        .then(commit)
        .catch(() => {
          if (img.complete && img.naturalWidth > 0) commit();
        });
    } else {
      img.onload = commit;
    }
  });

  const render = ({ thetaRad, pitchRad = 0.10, photoMix, ringSlots, sizePx }: PhotoSphereRenderParams): boolean => {
    if (disposed || contextLost || !gl || loadedCount === 0) return false;

    const clampedDpr = Math.min(2, window.devicePixelRatio || 1);
    const targetPx = Math.max(96, Math.min(720, Math.round(sizePx * clampedDpr)));
    if (Math.abs(canvas.width - targetPx) > 8) {
      canvas.width = targetPx;
      canvas.height = targetPx;
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);

    for (let i = 0; i < SLIDE_COUNT; i++) {
      ringBuffer[i] = Math.max(0, Math.min(SPHERE_CATEGORIES.length - 1, ringSlots[i] ?? 0));
    }

    gl.uniform1f(uThetaLoc, thetaRad);
    gl.uniform1f(uPitchLoc, pitchRad);
    gl.uniform1f(uPhotoMixLoc, Math.max(0, Math.min(1, photoMix)));
    gl.uniform1iv(uRingSlotsLoc, ringBuffer);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    canvas.removeEventListener('webglcontextrestored', handleContextRestored);
    if (gl) {
      if (texture) gl.deleteTexture(texture);
      if (quadBuf) gl.deleteBuffer(quadBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    }
  };

  return {
    canvas,
    isReady: () => !disposed && !contextLost && loadedCount > 0,
    render,
    dispose,
  };
}
