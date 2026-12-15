// 스티커 렌더러. 한 장의 스티커 = 칼선 실루엣 + 등급 테두리 + 장소 일러스트 + 볼록한 코팅 + 홀로 포일.
//  - 실루엣과 테두리, 일러스트는 SVG
//  - 포일·광택은 HTML 레이어 + CSS mask (기울기에 반응) → tilt.js
import { THEMES } from '../domain/themes.js';
import { shapePath, shapeMask, BORDER, VIEWBOX } from './shapes.js';
import { art } from './art.js';
import { uid, rng } from '../ui/dom.js';

/* 등급별 테두리 정의 */
function borderDefs(id, tier, edition) {
  if (edition === 'redblack') {
    return `<linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#140608"/><stop offset=".5" stop-color="#050306"/><stop offset="1" stop-color="#1a0509"/></linearGradient>
      <filter id="${id}velvet" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="3" seed="11"/>
        <feColorMatrix values="0 0 0 0 .62  0 0 0 0 .02  0 0 0 0 .09  2.4 0 0 0 -1.05"/>
      </filter>
      <filter id="${id}velvet2" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="4"/>
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 .5  0 0 0 0 .55  0 0 0 9 -8.2"/>
      </filter>`;
  }
  const G = {
    common: ['#ffffff', '#f6f4ef', '#ffffff', '#ebe8e1', '#fbfaf6'],
    bronze: ['#6e4220', '#d9a066', '#8c5a2b', '#f3c993', '#7a4a24'],
    silver: ['#7d848b', '#f4f6f8', '#a7adb3', '#ffffff', '#8d9399'],
    platinum: ['#b9bdc8', '#ffffff', '#d4d8e2', '#f6f2ff', '#c3c8d4'],
    diamond: ['#bfe6ff', '#ffffff', '#f4d4ff', '#d4fff0', '#fff4c8'],
  };
  const stops = edition === 'starlight' ? ['#c9cdd8', '#ffffff', '#dfe2ea', '#fbf8ef', '#cfd3dc'] : (G[tier] || G.common);
  return `<linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1">${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
}

function borderExtras(id, tier, edition, maskId) {
  if (edition === 'redblack') {
    return `<rect x="-22" y="-22" width="244" height="244" filter="url(#${id}velvet)" mask="url(#${maskId})"/>
      <rect x="-22" y="-22" width="244" height="244" filter="url(#${id}velvet2)" mask="url(#${maskId})" opacity=".7"/>`;
  }
  if (edition === 'starlight') {
    const r = rng('starlight');
    let s = '';
    for (let i = 0; i < 70; i++) {
      const x = -20 + r() * 240, y = -20 + r() * 240, k = 0.5 + r() * 1.6;
      s += r() > 0.8
        ? `<path d="M${x},${y - k * 2} L${x + k * 0.5},${y - k * 0.5} L${x + k * 2},${y} L${x + k * 0.5},${y + k * 0.5} L${x},${y + k * 2} L${x - k * 0.5},${y + k * 0.5} L${x - k * 2},${y} L${x - k * 0.5},${y - k * 0.5} Z" fill="#d9b45e"/>`
        : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(k * 0.5).toFixed(2)}" fill="${r() > 0.5 ? '#c9a24f' : '#ffffff'}"/>`;
    }
    return `<g mask="url(#${maskId})">${s}</g>`;
  }
  if (tier === 'diamond') {
    const r = rng('facet');
    let s = '';
    for (let i = 0; i < 26; i++) {
      const x = -20 + r() * 240, y = -20 + r() * 240, k = 8 + r() * 16;
      s += `<path d="M${x},${y} l${k},${k * 0.4} l${-k * 0.6},${k}z" fill="#fff" opacity="${(0.25 + r() * 0.5).toFixed(2)}"/>`;
    }
    return `<g mask="url(#${maskId})">${s}</g>`;
  }
  return '';
}

/**
 * @param {object} o
 * @param {string} o.theme   장소 테마 키
 * @param {string} o.slot    시간대
 * @param {string} o.tier    등급 id
 * @param {string|null} o.edition  한정판 id
 * @param {string} o.pack    스티커팩 (gloss | washi | matte | prism)
 * @param {number} [o.size]  px
 * @param {string} [o.seed]  모양 시드
 * @param {boolean} [o.locked] 아직 못 모은 스티커 (칼선만)
 */
export function renderSticker({ theme, slot = 'day', tier = 'common', edition = null, pack = 'gloss', size = 140, seed, locked = false, label = '' }) {
  const t = THEMES[theme] || THEMES.city;
  const shape = t.shape;
  const sd = seed || theme;
  const d = shapePath(shape, sd);
  const id = uid('s');
  const maskId = `${id}m`;
  const clipId = `${id}c`;
  const artSlot = edition ? 'night' : slot;
  const mask = shapeMask(shape, sd);
  const tilt = r2(rng(sd + tier + (edition || ''))() * 8 - 4);

  if (locked) {
    return `<div class="sticker is-locked" style="--size:${size}px" aria-label="${label || '아직 모으지 않은 스티커'}">
      <svg class="st-svg" viewBox="${VIEWBOX}" aria-hidden="true">
        <path d="${d}" fill="rgba(255,255,255,.03)" stroke="currentColor" stroke-width="${BORDER * 2}" stroke-linejoin="round" opacity=".06"/>
        <path d="${d}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 5" transform="translate(0,0)" opacity=".5"/>
      </svg></div>`;
  }

  const darkEdge = edition === 'redblack' ? '#000' : 'rgba(60,50,40,.55)';
  const svg = `<svg class="st-svg" viewBox="${VIEWBOX}" aria-hidden="true">
    <defs>
      ${borderDefs(id, tier, edition)}
      <mask id="${maskId}" maskUnits="userSpaceOnUse" x="-22" y="-22" width="244" height="244"><path d="${d}" fill="#fff" stroke="#fff" stroke-width="${BORDER * 2}" stroke-linejoin="round"/></mask>
      <clipPath id="${clipId}"><path d="${d}"/></clipPath>
      <radialGradient id="${id}dome" cx=".32" cy=".24" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".4" stop-color="#fff" stop-opacity=".06"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>
      <filter id="${id}in" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3.5"/></filter>
    </defs>
    <g transform="translate(0,2.4)"><rect x="-22" y="-22" width="244" height="244" fill="${darkEdge}" mask="url(#${maskId})"/></g>
    <rect x="-22" y="-22" width="244" height="244" fill="url(#${id}b)" mask="url(#${maskId})"/>
    ${borderExtras(id, tier, edition, maskId)}
    <g clip-path="url(#${clipId})">
      ${art(theme, artSlot, id + 'a')}
      ${edition === 'redblack' ? '<rect width="200" height="200" fill="#7a0016" opacity=".18" style="mix-blend-mode:multiply"/>' : ''}
      <path d="${d}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="7" filter="url(#${id}in)"/>
      <rect x="-10" y="-10" width="220" height="220" fill="url(#${id}dome)"/>
    </g>
    <path d="${d}" fill="none" stroke="${edition === 'redblack' ? '#ff4060' : '#fff'}" stroke-opacity="${edition === 'redblack' ? 0.35 : 0.7}" stroke-width="1.2"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1" stroke-linejoin="round" transform="translate(100 100) scale(1.13) translate(-100 -100)" style="mix-blend-mode:soft-light"/>
  </svg>`;

  const tape = pack === 'washi' ? tapeSvg(t.tape, id) : '';
  return `<div class="sticker tier-${tier} ${edition ? 'ed-' + edition : ''} pack-${pack}" data-tilt
      style="--size:${size}px; --mask:${mask}; --rest:${tilt}deg" ${label ? `aria-label="${label}" role="img"` : 'aria-hidden="true"'}>
    <div class="st-body">
      ${svg}
      <div class="st-foil"></div>
      <div class="st-sparkle"></div>
      <div class="st-glare"></div>
    </div>
    ${tape}
  </div>`;
}

const r2 = (n) => Math.round(n * 100) / 100;

/** 마스킹테이프: 양 끝이 찢긴 반투명 종이 */
export function tapeSvg(color, id = uid('t'), cls = 'st-tape') {
  const r = rng(id);
  let left = 'M6,0', right = '';
  for (let y = 0; y <= 22; y += 2.75) left += ` L${(r() * 4).toFixed(1)},${y.toFixed(1)}`;
  for (let y = 22; y >= 0; y -= 2.75) right += ` L${(86 + r() * 4).toFixed(1)},${y.toFixed(1)}`;
  const d = `${left} L84,22 ${right} Z`;
  return `<svg class="${cls}" viewBox="0 0 90 22" aria-hidden="true">
    <defs><pattern id="${id}tp" width="6" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><rect width="6" height="22" fill="${color}"/><rect width="2" height="22" fill="#fff" opacity=".16"/></pattern></defs>
    <path d="${d}" fill="url(#${id}tp)" opacity=".82"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".6"/>
  </svg>`;
}
