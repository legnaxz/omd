// 스티커북: 박리지(실리콘 이형지) 위에 모은 스티커를 붙여 둔다.
import { store } from '../store.js';
import { esc, $, $$ } from '../ui/dom.js';
import { collection, seedSample } from '../domain/diary.js';
import { PRESET_PLACES } from '../location/places.js';
import { TIERS, EDITIONS, tierName } from '../stickers/tiers.js';
import { renderSticker } from '../stickers/render.js';
import { THEMES } from '../domain/themes.js';
import { fmtDot } from '../domain/time.js';

const FILTERS = [{ id: 'all', name: '전체' }, ...TIERS.map((t) => ({ id: t.id, name: t.name })), { id: 'limited', name: '한정판' }];

export function mountBook(root) {
  let filter = 'all';

  function render() {
    const state = store.get();
    const items = collection(state);
    const shown = items.filter((g) => filter === 'all' ? true : filter === 'limited' ? !!g.edition : (g.tier === filter && !g.edition));
    const visitedIds = new Set(items.map((g) => g.placeId));
    const missing = filter === 'all' ? PRESET_PLACES.filter((p) => !visitedIds.has(p.id)) : [];
    const counts = { all: items.length, limited: items.filter((g) => g.edition).length };
    TIERS.forEach((t) => { counts[t.id] = items.filter((g) => g.tier === t.id && !g.edition).length; });
    const total = state.visits.length;

    root.innerHTML = `
    <section class="screen book">
      <header class="screen__head">
        <div>
          <div class="eyebrow">Sticker Book</div>
          <h1 class="screen__title h-serif">스티커북</h1>
          <p class="screen__sub">${total ? `${items.length}종 · 모두 ${total}장 · 같은 장소를 다시 찾을수록 테두리가 귀해져요` : '장소에서 첫 문장을 쓰면 한 장씩 붙어요'}</p>
        </div>
        <div class="tier-ladder" aria-label="등급 사다리">
          ${TIERS.map((t) => `<span class="tier-dot tier-dot--${t.id}" title="${t.name}: ${t.visits}${t.visits === 5 ? '회 이상' : '회'}"></span>`).join('')}
        </div>
      </header>
      <div class="filters" role="tablist" aria-label="등급 필터">
        ${FILTERS.map((f) => `<button class="chip ${filter === f.id ? 'is-on' : ''}" data-filter="${f.id}" role="tab" aria-selected="${filter === f.id}">${f.name}<span class="chip__n">${counts[f.id] ?? 0}</span></button>`).join('')}
      </div>
      <div class="liner">
        <div class="liner__print" aria-hidden="true">JANGSO · STICKER · RELEASE PAPER · JANGSO · STICKER · RELEASE PAPER</div>
        ${shown.length || missing.length ? `<div class="sticker-grid">
          ${shown.map((g) => item(g, state)).join('')}
          ${missing.map((p) => `<figure class="slot is-missing">
            <div class="slot__st">${renderSticker({ theme: p.theme, locked: true, size: 150, seed: p.id })}</div>
            <figcaption><strong>${esc(p.short)}</strong><span>아직 가지 않은 곳</span></figcaption>
          </figure>`).join('')}
        </div>` : `<div class="empty"><p>이 등급의 스티커가 아직 없어요.</p></div>`}
        ${total === 0 ? `<div class="empty"><p class="h-serif">빈 스티커북</p><p>오늘 페이지에 첫 문장을 쓰면 장소 스티커를 받아요.<br/>미리 보고 싶다면 지난 2주의 샘플 기록을 채울 수 있어요.</p><button class="btn" data-seed>샘플 기록 채우기</button></div>` : ''}
      </div>
    </section>`;

    $$('[data-filter]', root).forEach((b) => b.addEventListener('click', () => { filter = b.dataset.filter; render(); }));
    $('[data-seed]', root)?.addEventListener('click', () => { seedSample(); render(); });
  }

  function item(g, state) {
    const ed = g.edition ? EDITIONS[g.edition] : null;
    const name = g.place?.short || g.name;
    return `<figure class="slot ${ed ? 'is-limited ed-' + g.edition : ''}">
      <div class="slot__st">${renderSticker({ theme: g.theme, tier: g.tier, edition: g.edition, pack: state.diary.pack, size: 150, seed: g.placeId, label: `${name} ${tierName(g.tier)}` })}</div>
      <figcaption>
        <strong>${esc(name)}</strong>
        <span class="slot__tier"><i class="tier-dot tier-dot--${g.edition || g.tier}"></i>${ed ? esc(ed.name) : tierName(g.tier)}</span>
        <span class="slot__meta">방문 ${g.visitsTotal}회${ed ? ` · 이 한정판 ${g.count}장` : ''} · ${esc(THEMES[g.theme]?.name || '')}</span>
        <span class="slot__meta">${fmtDot(new Date(g.lastAt))}</span>
      </figcaption>
      ${ed ? `<span class="ltd ltd--${g.edition} slot__badge">LIMITED</span>` : ''}
    </figure>`;
  }

  render();
  return () => {};
}
