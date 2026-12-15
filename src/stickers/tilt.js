// 기울이기: 포인터(마우스·터치)나 기기 기울기로 스티커를 3D 로 돌리고 포일·광택을 흘린다.
// CSS 변수만 바꾸고 실제 그리기는 CSS 가 한다.
const MAX = 16;
let active = null;
let raf = 0;
let pending = null;

function apply(el, px, py) {
  // px, py: 0..1
  el.style.setProperty('--rx', `${((0.5 - py) * MAX).toFixed(2)}deg`);
  el.style.setProperty('--ry', `${((px - 0.5) * MAX).toFixed(2)}deg`);
  el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
  el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  el.style.setProperty('--hyp', Math.min(1, Math.hypot(px - 0.5, py - 0.5) * 2).toFixed(3));
}

function reset(el) {
  el.classList.remove('is-tilting');
  ['--rx', '--ry', '--mx', '--my', '--hyp'].forEach((p) => el.style.removeProperty(p));
}

function onMove(e) {
  const el = e.target.closest?.('.sticker[data-tilt]');
  if (active && active !== el) { reset(active); active = null; }
  if (!el) return;
  active = el;
  el.classList.add('is-tilting');
  const r = el.getBoundingClientRect();
  pending = [el, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (pending) apply(...pending); pending = null; });
}

function onLeave(e) {
  if (active && (!e.relatedTarget || !active.contains(e.relatedTarget))) { reset(active); active = null; }
}

let orientOn = false;
function onOrient(e) {
  if (e.gamma == null || e.beta == null) return;
  const px = Math.max(0, Math.min(1, 0.5 + e.gamma / 60));
  const py = Math.max(0, Math.min(1, 0.5 + (e.beta - 40) / 60));
  document.documentElement.style.setProperty('--dev-mx', `${(px * 100).toFixed(1)}%`);
  document.documentElement.style.setProperty('--dev-my', `${(py * 100).toFixed(1)}%`);
  if (!orientOn) { orientOn = true; document.documentElement.classList.add('has-orient'); }
}

export function initTilt() {
  document.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerout', onLeave, { passive: true });
  document.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse' && active) { reset(active); active = null; } }, { passive: true });
  // Android 등 권한이 필요 없는 기기에서만 자동으로 기울기를 쓴다 (iOS 는 권한 요청이 필요해 생략)
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function') {
    window.addEventListener('deviceorientation', onOrient, { passive: true });
  }
}
