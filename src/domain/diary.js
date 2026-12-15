// 일기·방문·코인 규칙
import { store } from '../store.js';
import { findPlace, PRESET_PLACES } from '../location/places.js';
import { THEMES } from './themes.js';
import { PAPERS, PACKS, COIN_RULES, PAPER_AUTO } from './catalog.js';
import { tierForVisits, editionAt } from '../stickers/tiers.js';
import { resolveNow, dayKey } from './time.js';

export function currentPlace(state = store.get()) {
  return findPlace(state, state.settings.placeId) || PRESET_PLACES[0];
}
export const now = (state = store.get()) => resolveNow(state.settings);

export const entryId = (dk, placeId) => `${dk}__${placeId}`;

/** 다이어리 설정과 장소로 실제 속지를 정한다. '장소 자동'이면 장소 테마 속지를 무료로 쓴다. */
export function resolvePaper(state, place) {
  const sel = state.diary.paper;
  if (sel && sel !== PAPER_AUTO && state.owned.papers.includes(sel)) return sel;
  return THEMES[place.theme]?.paper || 'lined';
}

export function visitsFor(state, placeId) {
  return state.visits.filter((v) => v.placeId === placeId);
}

/** 오늘 이 장소에서 받은 스티커(방문) */
export function todaysVisit(state, place, date) {
  const dk = dayKey(date);
  return state.visits.find((v) => v.placeId === place.id && v.dayKey === dk) || null;
}

/**
 * 오늘 이 장소의 일기를 가져오거나 만든다.
 * 처음 만들 때 방문을 기록하고 스티커를 한 장 준다 (하루 한 장소 한 번).
 */
export function ensureEntry(place, date) {
  const state = store.get();
  const dk = dayKey(date);
  const id = entryId(dk, place.id);
  let created = null;
  store.update((s) => {
    if (!s.entries[id]) {
      s.entries[id] = {
        id, dayKey: dk, placeId: place.id, place: { ...place },
        createdAt: date.getTime(), updatedAt: date.getTime(),
        text: '', paper: resolvePaper(s, place), coinsEarned: 0,
      };
    }
    if (place.custom && !s.customPlaces.some((p) => p.id === place.id)) s.customPlaces.push(place);
    if (!s.visits.some((v) => v.placeId === place.id && v.dayKey === dk)) {
      const n = visitsFor(s, place.id).length + 1;
      created = {
        id: `v-${id}`, placeId: place.id, dayKey: dk, at: date.getTime(),
        visitNo: n, tier: tierForVisits(n), edition: editionAt(date),
        theme: place.theme, name: place.short || place.landmark,
      };
      s.visits.push(created);
    }
  });
  return { entry: state.entries[id], newVisit: created };
}

/** 글을 저장하고, 규칙에 맞으면 코인을 준다. 얻은 코인 수를 돌려준다. */
export function saveText(id, text) {
  let gained = 0;
  store.update((s) => {
    const e = s.entries[id];
    if (!e) return;
    e.text = text;
    e.updatedAt = Date.now();
    const len = text.replace(/\s/g, '').length;
    const { firstPage, longPage } = COIN_RULES;
    let should = len >= firstPage.at ? firstPage.coins : 0;
    should += Math.min(longPage.max, Math.floor(len / longPage.every)) * longPage.coins;
    if (should > (e.coinsEarned || 0)) {
      gained = should - (e.coinsEarned || 0);
      e.coinsEarned = should;
      s.coins += gained;
    }
  }, { silent: true });
  return gained;
}

export function buy(kind, id) {
  const list = kind === 'paper' ? PAPERS : PACKS;
  const item = list.find((x) => x.id === id);
  const key = kind === 'paper' ? 'papers' : 'packs';
  const s = store.get();
  if (!item || s.owned[key].includes(id)) return { ok: true };
  if (s.coins < item.price) return { ok: false, need: item.price - s.coins };
  store.update((st) => { st.coins -= item.price; st.owned[key].push(id); });
  return { ok: true, spent: item.price };
}

/** 스티커북: 장소 + 한정판 조합별로 묶는다 */
export function collection(state = store.get()) {
  const groups = new Map();
  for (const v of state.visits) {
    const key = `${v.placeId}|${v.edition || 'base'}`;
    const place = findPlace(state, v.placeId);
    const g = groups.get(key) || {
      key, placeId: v.placeId, edition: v.edition, theme: v.theme, name: v.name,
      place, count: 0, firstAt: v.at, lastAt: v.at, tier: v.tier,
    };
    g.count += 1;
    g.lastAt = Math.max(g.lastAt, v.at);
    g.firstAt = Math.min(g.firstAt, v.at);
    groups.set(key, g);
  }
  // 등급은 그 장소의 전체 방문 수로 정한다
  for (const g of groups.values()) g.visitsTotal = visitsFor(state, g.placeId).length;
  for (const g of groups.values()) g.tier = tierForVisits(g.visitsTotal);
  return [...groups.values()].sort((a, b) => b.lastAt - a.lastAt);
}

/** 체험용 샘플: 지난 2주의 기록을 채워 등급과 한정판을 바로 볼 수 있게 한다 */
export function seedSample() {
  const plan = [
    ['gangnam-office', 13, '09:10'], ['gangnam-office', 11, '10:02'], ['gyeongbokgung', 10, '15:40'],
    ['gangnam-office', 9, '08:55'], ['haeundae', 8, '18:20'], ['gangnam-office', 7, '09:30'],
    ['gyeongbokgung', 6, '21:15'], ['jeju', 5, '06:20'], ['haeundae', 4, '11:00'],
    ['gangnam-office', 3, '13:45'], ['tokyo', 2, '23:40'], ['paris', 1, '20:30'], ['gyeongbokgung', 1, '16:05'],
  ];
  const texts = {
    'gangnam-office': ['창밖의 테헤란로는 오늘도 같은 속도로 흘렀다. 회의가 끝나고 남은 커피를 마시며, 내가 하고 싶은 말은 회의록이 아니라 이 한 줄이라는 걸 알았다.',
      '아침 햇빛이 모니터 가장자리에 걸려 있었다. 오늘 쓴 문서보다 이 원고지 한 장이 더 오래 남을 것 같다.'],
    gyeongbokgung: ['근정전 처마 끝이 하늘로 살짝 들려 있었다. 기와 위로 바람이 지나가는 소리를 처음 들었다.',
      '해가 지고 나니 궁의 담장이 더 낮아 보였다. 오래된 것은 밤에 더 조용해진다.'],
    haeundae: ['수평선이 오늘은 유난히 또렷했다. 파도가 발목까지 올라왔다가 아무 말 없이 돌아갔다.'],
    jeju: ['오름 위로 해가 올라오기 전, 삼나무 사이로 안개가 천천히 빠져나갔다.'],
    tokyo: ['자정 가까운 골목. 붉은 등 아래에서 모르는 사람들과 같은 국물을 마셨다.'],
    paris: ['철탑에 불이 켜지는 순간 잔디 위의 모두가 잠깐 말을 멈췄다.'],
  };
  const cnt = {};
  store.update((s) => {
    for (const [placeId, daysAgo, hm] of plan) {
      const place = findPlace(s, placeId);
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      const [h, m] = hm.split(':').map(Number);
      d.setHours(h, m, 0, 0);
      const dk = dayKey(d);
      const id = entryId(dk, placeId);
      if (s.entries[id]) continue;
      cnt[placeId] = (cnt[placeId] || 0);
      const list = texts[placeId];
      s.entries[id] = {
        id, dayKey: dk, placeId, place: { ...place }, createdAt: d.getTime(), updatedAt: d.getTime(),
        text: list[cnt[placeId]++ % list.length], paper: THEMES[place.theme].paper, coinsEarned: 10, sample: true,
      };
      if (!s.visits.some((v) => v.placeId === placeId && v.dayKey === dk)) {
        s.visits.push({ id: `v-${id}`, placeId, dayKey: dk, at: d.getTime(), visitNo: 0, tier: 'common',
          edition: editionAt(d), theme: place.theme, name: place.short, sample: true });
      }
    }
    // 방문 순서대로 번호와 등급을 다시 매긴다
    s.visits.sort((a, b) => a.at - b.at);
    const seen = {};
    for (const v of s.visits) { seen[v.placeId] = (seen[v.placeId] || 0) + 1; v.visitNo = seen[v.placeId]; v.tier = tierForVisits(v.visitNo); }
    s.coins += 60;
  });
}
