// localStorage 저장소. 모든 변경은 store.update()를 거치고, 짧게 모아서(debounce) 저장한다.
// 탭을 닫거나 숨길 때는 즉시 저장해 새로고침해도 글이 사라지지 않는다.
import { START_COINS, PAPERS } from './domain/catalog.js';

const KEY = 'jangso-diary:v1';

const defaults = () => ({
  version: 1,
  coins: START_COINS,
  settings: { placeId: 'gangnam-office', timeMode: 'auto', manualTime: '23:30' },
  diary: { cover: 'cognac', ring: 'gold', paper: 'auto', pack: 'gloss' },
  owned: { papers: PAPERS.filter((p) => p.price === 0).map((p) => p.id), packs: ['gloss', 'washi'] },
  customPlaces: [],
  entries: {},   // id -> entry
  visits: [],    // 방문 = 스티커 한 장
  lastSavedAt: null,
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const data = JSON.parse(raw);
    const base = defaults();
    return {
      ...base, ...data,
      settings: { ...base.settings, ...data.settings },
      diary: { ...base.diary, ...data.diary },
      owned: { ...base.owned, ...data.owned },
    };
  } catch {
    return defaults();
  }
}

let state = load();
const subs = new Set();
let timer = null;

function persist() {
  timer = null;
  try {
    state.lastSavedAt = Date.now();
    localStorage.setItem(KEY, JSON.stringify(state));
    subs.forEach((fn) => fn(state, { saved: true }));
  } catch {
    /* 저장 공간이 가득 찬 경우 등: 다음 변경 때 다시 시도 */
  }
}

export const store = {
  get: () => state,
  update(fn, { silent = false } = {}) {
    fn(state);
    clearTimeout(timer);
    timer = setTimeout(persist, 350);
    if (!silent) subs.forEach((f) => f(state, { saved: false }));
  },
  flush() { if (timer) { clearTimeout(timer); persist(); } },
  subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  reset() { state = defaults(); persist(); subs.forEach((f) => f(state, { saved: false })); },
};

window.addEventListener('pagehide', () => store.flush());
document.addEventListener('visibilitychange', () => { if (document.hidden) store.flush(); });
