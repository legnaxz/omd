// 장소 도장: 원형 고무 도장. 잉크 번짐과 빠짐을 SVG 필터로 표현한다.
import { esc, uid } from './dom.js';
import { fmtDot } from '../domain/time.js';

export function renderStamp(place, date, ink) {
  const id = uid('st');
  const top = esc((place.en || place.city || '').slice(0, 26));
  const name = esc(place.short || place.landmark);
  const fs = name.length > 6 ? 13 : name.length > 4 ? 16 : 19;
  return `<svg class="stamp" viewBox="0 0 140 140" role="img" aria-label="${name} 방문 도장" style="--ink:${ink}">
    <defs>
      <path id="${id}arc" d="M24,70 A46,46 0 0 1 116,70"/>
      <path id="${id}arc2" d="M28,74 A42,42 0 0 0 112,74"/>
      <filter id="${id}rough" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="3" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="2" seed="17" result="n2"/>
        <feColorMatrix in="n2" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.8 0 0 0 2.25" result="m"/>
        <feComposite in="d" in2="m" operator="in"/>
      </filter>
    </defs>
    <g filter="url(#${id}rough)" fill="none" stroke="var(--ink)">
      <circle cx="70" cy="70" r="62" stroke-width="3.2"/>
      <circle cx="70" cy="70" r="55" stroke-width="1"/>
      <circle cx="70" cy="70" r="32" stroke-width="1"/>
      <g fill="var(--ink)" stroke="none" font-family="IBM Plex Sans KR, sans-serif" font-weight="600">
        <text font-size="8.4" letter-spacing="1.6"><textPath href="#${id}arc" startOffset="50%" text-anchor="middle">${top}</textPath></text>
        <text font-size="8" letter-spacing="2"><textPath href="#${id}arc2" startOffset="50%" text-anchor="middle">${esc(fmtDot(date))}</textPath></text>
        <text x="70" y="${74 + fs / 3}" text-anchor="middle" font-family="Noto Serif KR, serif" font-weight="700" font-size="${fs}">${name}</text>
        <path d="M18,70 l3,-3 l3,3 l-3,3z M116,70 l3,-3 l3,3 l-3,3z"/>
      </g>
    </g>
  </svg>`;
}
