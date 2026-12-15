// 작은 DOM 유틸리티. 프레임워크 없이 문자열 템플릿 + 이벤트 위임으로 그린다.
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

let seq = 0;
export const uid = (prefix = 'u') => `${prefix}${(++seq).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** 결정적 난수 (스티커 모양·별 배치가 매번 같게) */
export function rng(seed) {
  let a = typeof seed === 'number' ? seed : hash(String(seed));
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

let toastTimer;
export function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
}

export const coinIcon = () => `<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><defs><radialGradient id="coin-g" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff3c9"/><stop offset=".45" stop-color="#d8b061"/><stop offset="1" stop-color="#8a6526"/></radialGradient></defs><circle cx="10" cy="10" r="8.5" fill="url(#coin-g)"/><circle cx="10" cy="10" r="6.2" fill="none" stroke="#7a571e" stroke-opacity=".55" stroke-width=".8"/><path d="M7.4 7.2h5.2M10 7.2v6" stroke="#6a4b18" stroke-width="1.3" stroke-linecap="round" fill="none"/></svg>`;
