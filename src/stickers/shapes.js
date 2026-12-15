// 스티커 칼선 모양. 모두 0..200 상자 안의 닫힌 path 로 만든다.
import { rng } from '../ui/dom.js';

const f = (n) => Math.round(n * 10) / 10;

/** 점들을 지나는 부드러운 닫힌 곡선 (Catmull-Rom → Bezier) */
function smoothClosed(pts, k = 1) {
  const n = pts.length;
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k];
    const c2 = [p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k];
    d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + 'Z';
}

function polar(rFn, steps = 96) {
  const pts = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const r = rFn(t);
    pts.push([100 + r * Math.cos(t), 100 + r * Math.sin(t)]);
  }
  return smoothClosed(pts);
}

export const SHAPES = {
  // 아치: 위는 반원, 아래는 둥근 모서리
  arch: () => 'M22,182 L22,96 A78,78 0 0 1 178,96 L178,182 Q178,194 166,194 L34,194 Q22,194 22,182 Z',
  // 스캘럽: 바깥으로 볼록한 물결 테두리
  scallop: () => {
    const n = 16, R = 80, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      pts.push([100 + R * Math.cos(a), 100 + R * Math.sin(a)]);
    }
    const chord = 2 * R * Math.sin(Math.PI / n);
    const r = f(chord / 2 * 1.04);
    let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
    for (let i = 1; i <= n; i++) { const p = pts[i % n]; d += ` A${r},${r} 0 0 1 ${f(p[0])},${f(p[1])}`; }
    return d + 'Z';
  },
  // 블롭: 유기적인 덩어리
  blob: (seed = 'blob') => {
    const r = rng(seed), n = 9, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const rad = 74 + r() * 18;
      pts.push([100 + rad * Math.cos(a), 100 + rad * Math.sin(a) * 0.96]);
    }
    return smoothClosed(pts, 1.05);
  },
  // 잎사귀: 위아래가 뾰족하고 살짝 기운
  leaf: () => 'M100,8 C146,30 184,78 170,130 C160,166 128,186 100,194 C72,186 40,166 30,130 C16,78 54,30 100,8 Z',
  // 꽃잎(물방울): 위가 뾰족한 눈물방울
  petal: () => 'M100,8 C128,44 176,82 178,124 C180,164 144,194 100,194 C56,194 20,164 22,124 C24,82 72,44 100,8 Z',
  // 꽃: 다섯 장의 둥근 꽃잎 (벚꽃)
  flower: () => polar((t) => 64 + 28 * Math.pow(Math.abs(Math.cos((5 * (t + Math.PI / 2)) / 2)), 0.8), 180),
  // 구름: 불규칙한 볼록 테두리
  cloud: () => polar((t) => 76 + 8 * Math.cos(7 * t) + 6 * Math.cos(3 * t + 1) + 4 * Math.sin(11 * t), 180),
};

export function shapePath(shape, seed) {
  return (SHAPES[shape] || SHAPES.blob)(seed);
}

// 테두리 두께(viewBox 단위)와 viewBox
export const BORDER = 13;
export const VIEWBOX = '-22 -22 244 244';

const maskCache = new Map();
/** CSS mask 로 쓸 실루엣(테두리 포함) data URI */
export function shapeMask(shape, seed) {
  const key = shape + '|' + seed;
  if (!maskCache.has(key)) {
    const d = shapePath(shape, seed);
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${VIEWBOX}'><path d='${d}' fill='white' stroke='white' stroke-width='${BORDER * 2}' stroke-linejoin='round'/></svg>`;
    maskCache.set(key, `url('data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}')`);
  }
  return maskCache.get(key);
}
