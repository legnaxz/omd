// 앱 시작점: 해시 라우터 + 코인 표시 + 스티커 기울기
import { store } from './store.js';
import { $, $$, coinIcon } from './ui/dom.js';
import { initTilt } from './stickers/tilt.js';
import { mountToday } from './views/today.js';
import { mountBook } from './views/book.js';
import { mountConfig } from './views/config.js';
import { mountDrawer } from './views/drawer.js';

const ROUTES = { today: mountToday, book: mountBook, config: mountConfig, drawer: mountDrawer };
const view = $('#view');
let unmount = null;

function route() {
  const name = (location.hash.replace(/^#\/?/, '') || 'today').split('?')[0];
  const key = ROUTES[name] ? name : 'today';
  unmount?.();
  view.innerHTML = '';
  view.dataset.route = key;
  unmount = ROUTES[key](view);
  $$('.nav__tab').forEach((a) => {
    const on = a.dataset.route === key;
    a.classList.toggle('is-active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (key !== 'today') window.scrollTo(0, 0);
}

function renderCoins() {
  $('#coin-balance').innerHTML = `${coinIcon()}<span>${store.get().coins}</span>`;
}

store.subscribe(renderCoins);
window.addEventListener('hashchange', route);
initTilt();
renderCoins();
route();
