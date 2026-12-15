// 다이어리 구성: 표지, 링, 속지, 스티커팩. 속지와 일부 팩은 코인으로 산다.
import { store } from '../store.js';
import { esc, $$, toast, coinIcon } from '../ui/dom.js';
import { COVERS, RINGS, PAPERS, PACKS, COIN_RULES } from '../domain/catalog.js';
import { buy, currentPlace, seedSample } from '../domain/diary.js';
import { THEMES } from '../domain/themes.js';
import { renderSticker } from '../stickers/render.js';
import { binderVars, ringsHtml } from './today.js';

export function mountConfig(root) {
  let resetArmed = false;

  function render() {
    const s = store.get();
    const place = currentPlace(s);
    const autoPaper = THEMES[place.theme].paper;
    const previewPaper = s.diary.paper === 'auto' ? autoPaper : s.diary.paper;

    root.innerHTML = `
    <section class="screen config">
      <header class="screen__head">
        <div>
          <div class="eyebrow">My Diary</div>
          <h1 class="screen__title h-serif">다이어리 구성</h1>
          <p class="screen__sub">페이지에 60자를 넘기면 코인 ${COIN_RULES.firstPage.coins}, 400자마다 ${COIN_RULES.longPage.coins}씩 더 쌓여요.</p>
        </div>
        <div class="wallet">${coinIcon()}<strong>${s.coins}</strong><span>코인</span></div>
      </header>

      <div class="config__grid">
        <div class="preview" style="${binderVars(s)}">
          <div class="preview__cover leather"><span class="preview__emboss">장소 일기</span><span class="preview__strap"></span></div>
          <div class="preview__page paper paper--${previewPaper}">
            ${ringsHtml()}
            <div class="ruling preview__ruling"></div>
            <div class="preview__sticker">${renderSticker({ theme: place.theme, tier: 'platinum', pack: s.diary.pack, size: 104, seed: place.id })}</div>
          </div>
        </div>

        <div class="options">
          ${group('표지', 'cover', COVERS.map((c) => swatch('cover', c.id, c.name, s.diary.cover === c.id,
            `<span class="sw sw--leather leather" style="--base:${c.base};--hi:${c.hi};--lo:${c.lo};--r:8px"></span>`)))}
          ${group('링', 'ring', RINGS.map((r) => swatch('ring', r.id, r.name, s.diary.ring === r.id,
            `<span class="sw sw--ring metal" style="${r.stops.map((c, i) => `--r${i + 1}:${c}`).join(';')}"></span>`)))}
          ${group('속지', 'paper', [
            swatch('paper', 'auto', '장소 자동', s.diary.paper === 'auto', `<span class="sw sw--paper paper paper--${autoPaper}"><span class="ruling"></span><em>AUTO</em></span>`, `지금은 ${PAPERS.find((p) => p.id === autoPaper)?.name}`),
            ...PAPERS.map((p) => {
              const owned = s.owned.papers.includes(p.id);
              return swatch('paper', p.id, p.name, s.diary.paper === p.id,
                `<span class="sw sw--paper paper paper--${p.id}"><span class="ruling"></span></span>`, owned ? p.note : null, owned ? null : p.price);
            }),
          ], '장소 자동은 그 장소의 속지를 무료로 써요.')}
          ${group('스티커팩', 'pack', PACKS.map((p) => {
            const owned = s.owned.packs.includes(p.id);
            return swatch('pack', p.id, p.name, s.diary.pack === p.id,
              `<span class="sw sw--pack">${renderSticker({ theme: 'sea', tier: 'silver', pack: p.id, size: 60, seed: 'haeundae' })}</span>`, owned ? p.note : null, owned ? null : p.price);
          }))}

          <div class="opt-group danger">
            <div class="opt-group__head"><h2 class="eyebrow">데이터</h2></div>
            <div class="danger__row">
              <button class="btn" data-seed>샘플 기록 채우기</button>
              <button class="btn btn--ghost" data-reset>${resetArmed ? '한 번 더 누르면 모두 지워요' : '처음부터 다시'}</button>
            </div>
            <p class="opt-note">글과 스티커는 이 브라우저(localStorage)에 자동 저장돼요.</p>
          </div>
        </div>
      </div>
    </section>`;

    $$('[data-opt]', root).forEach((b) => b.addEventListener('click', () => {
      const [kind, id] = b.dataset.opt.split(':');
      const key = { cover: 'cover', ring: 'ring', paper: 'paper', pack: 'pack' }[kind];
      if ((kind === 'paper' && id !== 'auto') || kind === 'pack') {
        const res = buy(kind, id);
        if (!res.ok) { toast(`코인이 ${res.need} 부족해요. 페이지를 더 채워 보세요`); return; }
        if (res.spent) toast(`${res.spent} 코인으로 구매했어요`);
      }
      store.update((st) => { st.diary[key] = id; });
      render();
    }));
    root.querySelector('[data-seed]')?.addEventListener('click', () => { seedSample(); toast('지난 2주의 샘플 기록을 채웠어요'); render(); });
    root.querySelector('[data-reset]')?.addEventListener('click', () => {
      if (!resetArmed) { resetArmed = true; render(); setTimeout(() => { resetArmed = false; }, 4000); return; }
      resetArmed = false; store.reset(); toast('새 다이어리를 펼쳤어요'); render();
    });
  }

  function group(title, kind, items, note = '') {
    return `<div class="opt-group"><div class="opt-group__head"><h2 class="eyebrow">${title}</h2>${note ? `<span class="opt-note">${note}</span>` : ''}</div>
      <div class="opt-row opt-row--${kind}">${items.join('')}</div></div>`;
  }
  function swatch(kind, id, name, on, visual, note, price) {
    return `<button class="opt ${on ? 'is-on' : ''} ${price ? 'is-locked' : ''}" data-opt="${kind}:${id}" aria-pressed="${on}">
      ${visual}
      <span class="opt__name">${esc(name)}</span>
      ${price ? `<span class="opt__price">${coinIcon()}${price}</span>` : note ? `<span class="opt__note">${esc(note)}</span>` : ''}
    </button>`;
  }

  render();
  return () => {};
}
