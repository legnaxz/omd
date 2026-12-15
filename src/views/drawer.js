// 서랍: 지난 일기. 장소로 찾고 날짜로 정렬한다. 열면 그 페이지를 다시 펼쳐 이어 쓸 수 있다.
import { store } from '../store.js';
import { esc, $, $$ } from '../ui/dom.js';
import { saveText, seedSample } from '../domain/diary.js';
import { THEMES } from '../domain/themes.js';
import { renderSticker } from '../stickers/render.js';
import { renderStamp } from '../ui/stamp.js';
import { tierName, EDITIONS } from '../stickers/tiers.js';
import { fmtDate, fmtTime, slotOf } from '../domain/time.js';
import { openSheet } from './placeSheet.js';
import { fitManuscript } from './lantern.js';

export function mountDrawer(root) {
  let q = '';
  let order = 'desc';

  function list() {
    const s = store.get();
    const needle = q.trim().toLowerCase();
    return Object.values(s.entries)
      .filter((e) => e.text?.trim())
      .filter((e) => !needle || [e.place.country, e.place.city, e.place.district, e.place.street, e.place.landmark, e.place.short]
        .filter(Boolean).join(' ').toLowerCase().includes(needle))
      .sort((a, b) => order === 'desc' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt);
  }

  function render() {
    const s = store.get();
    const items = list();
    const total = Object.values(s.entries).filter((e) => e.text?.trim()).length;
    let lastMonth = '';
    root.innerHTML = `
    <section class="screen drawer">
      <header class="screen__head">
        <div><div class="eyebrow">Archive</div><h1 class="screen__title h-serif">서랍</h1>
        <p class="screen__sub">${total}장의 페이지</p></div>
      </header>
      <div class="drawer__tools">
        <label class="search">
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5"/><path d="M13.2 13.2L17 17"/></svg>
          <input class="input" type="search" placeholder="장소로 찾기 · 서울, 경복궁, 파리" value="${esc(q)}" data-q aria-label="장소로 찾기" />
        </label>
        <div class="seg">
          <button class="chip ${order === 'desc' ? 'is-on' : ''}" data-order="desc">최신순</button>
          <button class="chip ${order === 'asc' ? 'is-on' : ''}" data-order="asc">오래된순</button>
        </div>
      </div>
      <div class="drawer__list" data-list>
        ${items.length ? items.map((e) => {
          const d = new Date(e.createdAt);
          const m = `${d.getFullYear()}년 ${d.getMonth() + 1}월`;
          const head = m !== lastMonth ? `<h2 class="month">${m}</h2>` : '';
          lastMonth = m;
          const v = s.visits.find((x) => x.id === `v-${e.id}`);
          return `${head}<button class="leaf paper paper--${e.paper}" data-open="${esc(e.id)}">
            <span class="leaf__date"><b>${d.getDate()}</b><small>${['일', '월', '화', '수', '목', '금', '토'][d.getDay()]}</small></span>
            <span class="leaf__body">
              <span class="leaf__place">${esc(e.place.short || e.place.landmark)} <em>${esc([e.place.city, e.place.country].filter(Boolean).join(', '))}</em></span>
              <span class="leaf__text">${esc(e.text.slice(0, 140))}</span>
            </span>
            ${v ? `<span class="leaf__st">${renderSticker({ theme: v.theme, tier: v.tier, edition: v.edition, pack: s.diary.pack, size: 64, seed: v.placeId })}</span>` : ''}
          </button>`;
        }).join('') : `<div class="empty">${total ? '<p>그 장소의 페이지가 없어요.</p>' : '<p class="h-serif">서랍이 비어 있어요</p><p>오늘 쓴 페이지는 자동으로 여기에 들어와요.</p><button class="btn" data-seed>샘플 기록 채우기</button>'}</div>`}
      </div>
    </section>`;

    const input = $('[data-q]', root);
    input.addEventListener('input', () => {
      q = input.value;
      const pos = input.selectionStart;
      render();
      const ni = $('[data-q]', root); ni.focus(); ni.setSelectionRange(pos, pos);
    });
    $$('[data-order]', root).forEach((b) => b.addEventListener('click', () => { order = b.dataset.order; render(); }));
    $$('[data-open]', root).forEach((b) => b.addEventListener('click', () => openReader(b.dataset.open, render)));
    $('[data-seed]', root)?.addEventListener('click', () => { seedSample(); render(); });
  }

  render();
  return () => {};
}

function openReader(id, onClose) {
  const s = store.get();
  const e = s.entries[id];
  if (!e) return;
  const d = new Date(e.createdAt);
  const v = s.visits.find((x) => x.id === `v-${e.id}`);
  const theme = THEMES[e.place.theme] || THEMES.city;
  const body = `<article class="reader paper paper--${e.paper}">
      <header class="reader__head">
        <div>
          <div class="reader__date">${fmtDate(d)} · ${fmtTime(d)}</div>
          <h3 class="reader__title">${esc(e.place.landmark)}</h3>
          <div class="reader__addr">${esc([e.place.country, e.place.city, e.place.district, e.place.street].filter(Boolean).join(' · '))}</div>
        </div>
        <div class="reader__art">
          <div class="reader__stamp">${renderStamp(e.place, d, theme.stamp)}</div>
          ${v ? renderSticker({ theme: v.theme, tier: v.tier, edition: v.edition, pack: s.diary.pack, size: 96, seed: v.placeId, slot: slotOf(d) }) : ''}
        </div>
      </header>
      ${v ? `<div class="reader__tier">${tierName(v.tier)}${v.edition ? ' · ' + EDITIONS[v.edition].name : ''} · ${v.visitNo}번째 방문</div>` : ''}
      <div class="ruling reader__ruling"><textarea class="reader__text" aria-label="일기 본문" spellcheck="false">${esc(e.text)}</textarea></div>
    </article>`;
  openSheet(fmtDate(d), body, {
    wide: true,
    onMount(wrap, close) {
      const ta = $('.reader__text', wrap);
      fitManuscript(ta);
      const size = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
      size();
      let t;
      ta.addEventListener('input', () => { size(); clearTimeout(t); t = setTimeout(() => saveText(id, ta.value), 250); });
      const origClose = close;
      wrap.addEventListener('click', (ev) => { if (ev.target === wrap || ev.target.closest('[data-close]')) { saveText(id, ta.value); store.flush(); onClose(); } });
      void origClose;
    },
  });
}
