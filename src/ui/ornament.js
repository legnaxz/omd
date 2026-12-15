// 페이지 머리의 장소 띠. 장소 테마가 글보다 먼저 느껴지도록 페이지 맨 위에 얇게 깐다.
import { uid } from './dom.js';

const BANDS = {
  office: (id) => `<pattern id="${id}" width="14" height="28" patternUnits="userSpaceOnUse"><rect x=".5" y="8.5" width="13" height="13" fill="none" stroke="#c4553c" stroke-opacity=".55"/></pattern>
    <rect width="100%" height="28" fill="url(#${id})"/><rect y="4" width="100%" height="1" fill="#c4553c" opacity=".5"/><rect y="25" width="100%" height="1" fill="#c4553c" opacity=".5"/>`,
  palace: (id) => `<pattern id="${id}" width="14" height="28" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="#2f343b"/><rect x="6.5" width="1" height="14" fill="#000" opacity=".4"/>
      <circle cx="7" cy="16" r="6" fill="#3a3f47"/><circle cx="7" cy="16" r="3.4" fill="none" stroke="#9aa0a8" stroke-opacity=".5"/></pattern>
    <rect width="100%" height="22" fill="url(#${id})"/><rect y="22" width="100%" height="3" fill="#7b2a1e"/><rect y="25" width="100%" height="3" fill="#2f6f62" opacity=".85"/>`,
  sea: (id) => `<pattern id="${id}" width="24" height="28" patternUnits="userSpaceOnUse"><path d="M0,14 q6,-7 12,0 t12,0" fill="none" stroke="#2c6f93" stroke-width="1.2"/><path d="M0,20 q6,-5 12,0 t12,0" fill="none" stroke="#2c6f93" stroke-opacity=".45"/></pattern>
    <rect width="100%" height="28" fill="url(#${id})"/>`,
  forest: (id) => `<pattern id="${id}" width="22" height="28" patternUnits="userSpaceOnUse"><path d="M4,20 C6,10 14,8 18,8 C16,14 12,20 4,20 Z M4,20 L14,12" fill="none" stroke="#3f6b45" stroke-width="1"/></pattern>
    <rect width="100%" height="28" fill="url(#${id})"/><rect y="26" width="100%" height="1" fill="#3f6b45" opacity=".5"/>`,
  alley: (id) => `<pattern id="${id}" width="34" height="28" patternUnits="userSpaceOnUse"><path d="M0,6 Q17,12 34,6" stroke="#2a2224" fill="none"/><ellipse cx="17" cy="17" rx="4.6" ry="6.4" fill="#b3262b"/><rect x="15" y="9" width="4" height="1.6" fill="#2a2224"/><rect x="15" y="23" width="4" height="1.6" fill="#2a2224"/></pattern>
    <rect width="100%" height="28" fill="url(#${id})"/>`,
  city: (id) => `<pattern id="${id}" width="30" height="28" patternUnits="userSpaceOnUse"><path d="M0,26 L4,14 L26,14 L30,26 Z" fill="#6e7f8f"/><rect x="12" y="7" width="4" height="7" fill="#a2584a"/><rect x="18" y="17" width="4" height="5" rx="2" fill="#f4efe4"/></pattern>
    <rect width="100%" height="28" fill="url(#${id})"/>`,
  snow: (id) => `<pattern id="${id}" width="20" height="28" patternUnits="userSpaceOnUse"><path d="M10,8 v12 M4.8,11 l10.4,6 M4.8,17 l10.4,-6" stroke="#6f8fb0" stroke-width=".9"/></pattern>
    <rect width="100%" height="28" fill="url(#${id})"/>`,
  sunset: (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a5a"/><stop offset=".5" stop-color="#d2675a"/><stop offset="1" stop-color="#f6b26b"/></linearGradient>
    <rect width="100%" height="24" fill="url(#${id})" opacity=".9"/>`,
};

export function renderBand(theme) {
  const id = uid('band');
  return `<svg class="band band--${theme}" width="100%" height="28" aria-hidden="true" preserveAspectRatio="none"><defs></defs>${(BANDS[theme] || BANDS.city)(id)}</svg>`;
}

export const lanternSvg = () => `<svg class="lantern" viewBox="0 0 30 40" aria-hidden="true">
  <defs>
    <radialGradient id="lan-glass" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fff4d2"/><stop offset=".45" stop-color="#ffc979"/><stop offset="1" stop-color="#c47a2a" stop-opacity=".6"/></radialGradient>
    <linearGradient id="lan-brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a4120"/><stop offset=".5" stop-color="#d8b46a"/><stop offset="1" stop-color="#5a4120"/></linearGradient>
  </defs>
  <path d="M10,6 Q15,-1 20,6" fill="none" stroke="url(#lan-brass)" stroke-width="1.4"/>
  <path d="M8,9 L22,9 L20,6 L10,6 Z" fill="url(#lan-brass)"/>
  <path d="M9,10 L21,10 L22.5,30 L7.5,30 Z" fill="url(#lan-glass)"/>
  <path d="M9,10 L7.5,30 M21,10 L22.5,30 M15,10 L15,30" stroke="#6b4c20" stroke-width=".8" opacity=".8"/>
  <path d="M6,30 L24,30 L22,34 L8,34 Z" fill="url(#lan-brass)"/>
</svg>`;
