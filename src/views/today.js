// 오늘의 일기: 장소 머리 + 도장 + 오늘의 스티커 + 랜턴 글쓰기
import { store } from '../store.js';
import { esc, $, toast } from '../ui/dom.js';
import { THEMES, SLOT_LIGHT } from '../domain/themes.js';
import { COVERS, RINGS } from '../domain/catalog.js';
import { currentPlace, now, ensureEntry, saveText, todaysVisit, resolvePaper, entryId, visitsFor } from '../domain/diary.js';
import { dayKey, slotOf, SLOT_NAMES, fmtTime, fmtDot, weekdayEn } from '../domain/time.js';
import { editionAt, EDITIONS, tierName } from '../stickers/tiers.js';
import { renderSticker } from '../stickers/render.js';
import { art } from '../stickers/art.js';
import { renderStamp } from '../ui/stamp.js';
import { renderBand, lanternSvg } from '../ui/ornament.js';
import { attachLantern } from './lantern.js';
import { openPlaceSheet } from './placeSheet.js';

export function binderVars(state) {
  const cover = COVERS.find((c) => c.id === state.diary.cover) || COVERS[0];
  const ring = RINGS.find((r) => r.id === state.diary.ring) || RINGS[0];
  return `--base:${cover.base};--hi:${cover.hi};--lo:${cover.lo};${ring.stops.map((c, i) => `--r${i + 1}:${c}`).join(';')}`;
}

export function ringsHtml(count = 6) {
  // 6공: 위 3개, 아래 3개
  return `<div class="rings" aria-hidden="true">${Array.from({ length: count }, (_, i) => `<span class="ring-hole" data-i="${i}"><i class="ring metal"></i></span>`).join('')}</div>`;
}

export function mountToday(root) {
  let lantern = null;
  let flushCurrent = () => {};
  const onHide = () => flushCurrent();
  window.addEventListener('pagehide', onHide);

  function render() {
    const state = store.get();
    const place = currentPlace(state);
    const date = now(state);
    const theme = THEMES[place.theme] || THEMES.city;
    const slot = slotOf(date);
    const edition = editionAt(date);
    const paper = resolvePaper(state, place);
    const id = entryId(dayKey(date), place.id);
    const entry = state.entries[id];
    const visit = todaysVisit(state, place, date);
    const visitCount = visitsFor(state, place.id).length;

    root.innerHTML = `
    <section class="desk theme-${place.theme} slot-${slot} ${edition ? 'desk--' + edition : ''}"
      style="--amb:${theme.ambient}; --amb-a:${edition === 'redblack' ? 0.12 : SLOT_LIGHT[slot]}; --accent:${theme.accent}">
      <div class="desk__light" aria-hidden="true"></div>
      ${edition ? `<div class="desk__sky" aria-hidden="true"></div>` : ''}
      <div class="today">
        <div class="today__bar">
          <button class="place-btn" data-act="place" aria-label="장소 바꾸기">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10z"/><circle cx="10" cy="8" r="2.2"/></svg>
            <span class="place-btn__name">${esc(place.short || place.landmark)}</span>
            <span class="place-btn__theme">${esc(theme.name)}</span>
            <svg class="chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 8l4 4 4-4"/></svg>
          </button>
          <button class="time-btn" data-act="place" aria-label="시간 바꾸기">
            <span data-clock>${fmtTime(date)}</span><span class="dot"></span><span>${SLOT_NAMES[slot]}</span>
            ${edition ? `<span class="ltd ltd--${edition}">${EDITIONS[edition].name.replace(' 한정판', '')} 한정</span>` : ''}
          </button>
        </div>

        <div class="binder" style="${binderVars(state)}">
          <div class="binder__cover leather" aria-hidden="true"></div>
          <article class="page paper paper--${paper}">
            ${ringsHtml()}
            ${renderBand(place.theme)}
            <div class="page__mark" aria-hidden="true"><svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">${art(place.theme, slot, 'wm')}</svg></div>
            <header class="page__head">
              <div class="meta">
                <div class="meta__date"><span>${fmtDot(date)}</span><span>${weekdayEn(date)}</span></div>
                <h1 class="meta__title">${esc(place.landmark)}</h1>
              </div>
              <div class="head__art">
                <div class="head__stamp">${renderStamp(place, date, theme.stamp)}</div>
                <div class="head__sticker" data-sticker-slot>
                  ${visit ? stickerFor(visit, state, slot) : ghost(place)}
                </div>
              </div>
              <dl class="meta__grid">
                  <div><dt>나라</dt><dd>${esc(place.country)}</dd></div>
                  <div><dt>도시</dt><dd>${esc(place.city || '—')}</dd></div>
                  <div><dt>거리</dt><dd>${esc([place.district, place.street].filter(Boolean).join(' ') || '—')}</dd></div>
                  <div><dt>명소</dt><dd>${esc(place.landmark)}</dd></div>
                  <div><dt>시간</dt><dd data-clock>${fmtTime(date)}</dd></div>
                </dl>
            </header>

            <div class="writer ruling" data-writer>
              <label class="sr-only" for="diary-text">오늘의 일기</label>
              <textarea id="diary-text" class="writer__text" spellcheck="false" autocomplete="off"
                placeholder="오늘, ${esc(place.short || place.landmark)}에서.">${esc(entry?.text || '')}</textarea>
              <div class="writer__dim" aria-hidden="true"></div>
              <div class="writer__glow" aria-hidden="true"></div>
              <div class="lantern-wrap" aria-hidden="true">${lanternSvg()}</div>
            </div>

            <footer class="page__foot">
              <span data-saved>${entry ? '자동 저장됨' : '쓰기 시작하면 자동 저장돼요'}</span>
              <span>${visitCount ? `이 장소 ${visitCount}번째 방문 · ${tierName(visit?.tier || 'common')}` : '첫 방문'}</span>
            </footer>
            <div class="page__shade" aria-hidden="true"></div>
          </article>
        </div>
      </div>
    </section>`;

    const ta = $('#diary-text', root);
    const writer = $('[data-writer]', root);
    lantern?.destroy();
    lantern = attachLantern(writer, ta);

    let entryIdNow = entry ? id : null;
    let saveTimer;
    ta.addEventListener('input', () => {
      if (!entryIdNow) {
        const res = ensureEntry(place, now(store.get()));
        entryIdNow = res.entry.id;
        if (res.newVisit) onNewSticker(res.newVisit, slot);
      }
      clearTimeout(saveTimer);
      const val = ta.value;
      saveTimer = setTimeout(() => {
        const gained = saveText(entryIdNow, val);
        const el = $('[data-saved]', root);
        if (el) el.textContent = `자동 저장됨 · ${fmtTime(new Date())}`;
        if (gained) toast(`한 페이지를 채웠어요. 코인 +${gained}`);
      }, 250);
    });
    // 새로고침·이탈 직전 마지막 글자까지 저장
    const flush = () => { if (entryIdNow) { clearTimeout(saveTimer); saveText(entryIdNow, ta.value); store.flush(); } };
    flushCurrent = flush;

    root.querySelectorAll('[data-act="place"]').forEach((b) => b.addEventListener('click', () => {
      flush();
      openPlaceSheet(() => render());
    }));

    // 편의 모드: 데스크톱에서는 바로 쓸 수 있게 커서를 둔다
    if (window.matchMedia('(pointer: fine)').matches) {
      ta.focus({ preventScroll: true });
      ta.setSelectionRange(ta.value.length, ta.value.length);
    }
  }

  function onNewSticker(v, slot) {
    const slotEl = $('[data-sticker-slot]', root);
    if (slotEl) {
      slotEl.innerHTML = stickerFor(v, store.get(), slot, true);
    }
    const ed = v.edition ? ` · ${EDITIONS[v.edition].name}` : '';
    toast(`스티커를 받았어요 · ${v.name} ${tierName(v.tier)}${ed}`);
  }

  render();

  // 시계: 분이 바뀌면 시각만 갱신, 시간대가 바뀌면 다시 그린다
  let lastSlot = slotOf(now()) + editionAt(now());
  const tick = setInterval(() => {
    const d = now();
    root.querySelectorAll('[data-clock]').forEach((el) => { el.textContent = fmtTime(d); });
    const key = slotOf(d) + editionAt(d);
    if (key !== lastSlot && document.activeElement?.id !== 'diary-text') { lastSlot = key; render(); }
  }, 20000);

  return () => { clearInterval(tick); flushCurrent(); window.removeEventListener('pagehide', onHide); lantern?.destroy(); };
}

function stickerFor(visit, state, slot, isNew = false) {
  const html = renderSticker({
    theme: visit.theme, slot, tier: visit.tier, edition: visit.edition, pack: state.diary.pack,
    size: 128, seed: visit.placeId, label: `${visit.name} ${tierName(visit.tier)} 스티커`,
  });
  return (isNew ? html.replace('class="sticker ', 'class="sticker is-new ') : html)
    + `<div class="head__caption">${tierName(visit.tier)}${visit.edition ? ` · ${EDITIONS[visit.edition].name}` : ''}</div>`;
}

function ghost(place) {
  return renderSticker({ theme: place.theme, locked: true, size: 128, seed: place.id })
    + `<div class="head__caption is-muted">첫 문장을 쓰면<br/>오늘의 스티커가 붙어요</div>`;
}
