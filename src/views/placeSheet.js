// 장소와 시간 고르기. 프리셋 선택, 직접 입력, (실험) 현재 위치.
import { store } from '../store.js';
import { esc, $, $$, toast } from '../ui/dom.js';
import { PRESET_PLACES } from '../location/places.js';
import { ManualProvider, createGeoProvider } from '../location/provider.js';
import { THEMES, THEME_KEYS } from '../domain/themes.js';
import { renderSticker } from '../stickers/render.js';
import { currentPlace, visitsFor } from '../domain/diary.js';
import { tierForVisits } from '../stickers/tiers.js';

const closeIcon = '<svg viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12"/></svg>';

export function openSheet(title, bodyHtml, { onMount, wide = false } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-backdrop';
  wrap.innerHTML = `<div class="sheet ${wide ? 'sheet--wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="sheet__head"><h2 class="sheet__title">${esc(title)}</h2><button class="sheet__close" data-close aria-label="닫기">${closeIcon}</button></div>
    <div class="sheet__body">${bodyHtml}</div></div>`;
  const prevFocus = document.activeElement;
  const close = () => {
    wrap.remove();
    document.removeEventListener('keydown', onKey);
    document.body.style.overflow = '';
    prevFocus?.focus?.({ preventScroll: true });
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(wrap);
  document.body.style.overflow = 'hidden';
  $('.sheet__close', wrap).focus({ preventScroll: true });
  onMount?.(wrap, close);
  return close;
}

export function openPlaceSheet(onDone) {
  const state = store.get();
  const cur = currentPlace(state);
  const { timeMode, manualTime } = state.settings;

  const row = (p) => {
    const n = visitsFor(state, p.id).length;
    return `<button class="place-row ${p.id === cur.id ? 'is-on' : ''}" data-place="${esc(p.id)}">
      <span class="place-row__st">${renderSticker({ theme: p.theme, tier: tierForVisits(Math.max(1, n)), size: 48, seed: p.id, locked: n === 0 })}</span>
      <span class="place-row__txt">
        <strong>${esc(p.short || p.landmark)}</strong>
        <small>${esc([p.country, p.city, p.district].filter(Boolean).join(' · '))}</small>
      </span>
      <span class="place-row__meta">${esc(THEMES[p.theme]?.name || '')}<br/><em>${n ? `방문 ${n}회` : '미방문'}</em></span>
    </button>`;
  };
  const customs = state.customPlaces;

  const body = `
    <div class="ps">
      <div class="ps__section">
        <div class="eyebrow">장소</div>
        <div class="place-list">${PRESET_PLACES.map(row).join('')}${customs.map(row).join('')}</div>
      </div>

      <details class="ps__section ps__custom">
        <summary><span class="eyebrow">직접 입력</span><span class="ps__hint">목록에 없는 곳</span></summary>
        <form class="ps__form" data-custom>
          <label class="field"><span>나라</span><input class="input" name="country" placeholder="대한민국" required /></label>
          <label class="field"><span>도시</span><input class="input" name="city" placeholder="서울" /></label>
          <label class="field"><span>구 · 동</span><input class="input" name="district" placeholder="마포구" /></label>
          <label class="field"><span>거리</span><input class="input" name="street" placeholder="연남로" /></label>
          <label class="field"><span>명소</span><input class="input" name="landmark" placeholder="경의선 숲길" required /></label>
          <label class="field"><span>테마</span><select class="input" name="theme">${THEME_KEYS.map((k) => `<option value="${k}">${esc(THEMES[k].name)}</option>`).join('')}</select></label>
          <button class="btn btn--solid ps__submit" type="submit">이 장소에서 쓰기</button>
        </form>
      </details>

      <div class="ps__section">
        <div class="ps__row">
          <div><div class="eyebrow">시간</div><p class="ps__hint">별빛 한정 20:00–05:00 · 레드블랙 한정 23:00–01:00</p></div>
          <div class="seg" role="radiogroup" aria-label="시간 기준">
            <button class="chip ${timeMode === 'auto' ? 'is-on' : ''}" data-time="auto" role="radio" aria-checked="${timeMode === 'auto'}">지금 시각</button>
            <button class="chip ${timeMode === 'manual' ? 'is-on' : ''}" data-time="manual" role="radio" aria-checked="${timeMode === 'manual'}">직접 지정</button>
          </div>
        </div>
        <input class="input ps__time" type="time" value="${esc(manualTime)}" ${timeMode === 'manual' ? '' : 'hidden'} aria-label="지정 시각" />
      </div>

      <div class="ps__section ps__geo">
        <button class="btn" data-geo>
          <svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="3"/><path d="M10 1v4M10 15v4M1 10h4M15 10h4"/></svg>
          현재 위치로 찾기 <small>(실험)</small>
        </button>
        <p class="ps__hint">GPS 좌표를 등록된 장소에 맞춰 봅니다. 600m 안에 없으면 좌표 장소로 기록돼요.</p>
      </div>
    </div>`;

  openSheet('장소와 시간', body, {
    onMount(wrap, close) {
      const choose = (place) => {
        store.update((s) => {
          s.settings.placeId = place.id;
          if (place.custom && !s.customPlaces.some((p) => p.id === place.id)) s.customPlaces.push(place);
        });
        close();
        onDone?.();
      };
      $$('[data-place]', wrap).forEach((b) => b.addEventListener('click', async () => {
        const id = b.dataset.place;
        const preset = await ManualProvider.resolve({ placeId: id });
        choose(preset.id === id ? preset : store.get().customPlaces.find((p) => p.id === id) || preset);
      }));
      $('[data-custom]', wrap).addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target).entries());
        choose(await ManualProvider.resolve({ custom: fd }));
      });
      const timeInput = $('.ps__time', wrap);
      $$('[data-time]', wrap).forEach((b) => b.addEventListener('click', () => {
        const mode = b.dataset.time;
        store.update((s) => { s.settings.timeMode = mode; });
        $$('[data-time]', wrap).forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', x === b); });
        timeInput.hidden = mode !== 'manual';
        onDone?.();
      }));
      timeInput.addEventListener('change', () => {
        store.update((s) => { s.settings.manualTime = timeInput.value || '23:30'; });
        onDone?.();
      });
      const geo = createGeoProvider();
      const geoBtn = $('[data-geo]', wrap);
      if (!geo.available) geoBtn.disabled = true;
      geoBtn.addEventListener('click', async () => {
        geoBtn.disabled = true;
        try { choose(await geo.resolve()); toast('현재 위치로 장소를 맞췄어요'); }
        catch { toast('위치를 가져오지 못했어요. 목록에서 골라 주세요'); geoBtn.disabled = false; }
      });
    },
  });
}
