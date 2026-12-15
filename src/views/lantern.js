// 랜턴: 커서 바로 아래에 매달려 따라다니고, 위쪽으로 부채꼴 빛을 비춘다.
// textarea 의 커서 위치는 같은 스타일을 복사한 거울(mirror) 요소로 잰다.
const COPY = ['boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'fontFamily', 'fontSize',
  'fontWeight', 'fontStyle', 'letterSpacing', 'lineHeight', 'textTransform', 'wordSpacing', 'textIndent',
  'whiteSpace', 'wordBreak', 'overflowWrap', 'tabSize', 'fontVariantLigatures', 'fontFeatureSettings'];

// 원고지: 한글 한 글자와 띄어쓰기가 정확히 한 칸(28px)을 차지하도록 자간·어간을 맞춘다
export function fitManuscript(ta) {
  if (!ta.closest('.paper--manuscript')) return;
  const cs = getComputedStyle(ta);
  const probe = document.createElement('span');
  Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', whiteSpace: 'pre', letterSpacing: '0px', wordSpacing: '0px',
  fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight });
  document.body.appendChild(probe);
  const w = (t) => { probe.textContent = t; return probe.getBoundingClientRect().width; };
  const han = w('가가가가') / 4;
  const sp = w('가 가') - w('가가');
  probe.remove();
  const cell = parseFloat(getComputedStyle(ta.closest('.paper')).getPropertyValue('--cell')) || 28;
  ta.style.letterSpacing = `${(cell - han).toFixed(2)}px`;
  ta.style.wordSpacing = `${(han - sp).toFixed(2)}px`;
  ta.style.paddingLeft = `${((cell - han) / 2).toFixed(2)}px`;
}


export function attachLantern(writer, ta) {
  const mirror = document.createElement('div');
  mirror.setAttribute('aria-hidden', 'true');
  mirror.className = 'caret-mirror';
  const marker = document.createElement('span');
  document.body.appendChild(mirror);

  let raf = 0;

  function syncMirror() {
    const cs = getComputedStyle(ta);
    COPY.forEach((p) => { mirror.style[p] = cs[p]; });
    mirror.style.width = ta.clientWidth + 'px';
    mirror.style.whiteSpace = 'pre-wrap';
    mirror.style.overflowWrap = 'break-word';
  }

  function autosize() {
    ta.style.height = 'auto';
    ta.style.height = ta.scrollHeight + 'px';
  }

  function measure() {
    raf = 0;
    autosize();
    syncMirror();
    const pos = ta.selectionEnd ?? ta.value.length;
    mirror.textContent = ta.value.slice(0, pos);
    marker.textContent = ta.value.slice(pos, pos + 1) || '​';
    mirror.appendChild(marker);
    const lh = parseFloat(getComputedStyle(ta).lineHeight) || 40;
    const charW = parseFloat(getComputedStyle(ta).fontSize) || 18;
    const x = ta.offsetLeft + marker.offsetLeft + charW * 0.4;
    const y = ta.offsetTop + marker.offsetTop;
    writer.style.setProperty('--lx', `${Math.round(x)}px`);
    writer.style.setProperty('--ly', `${Math.round(y + lh - 4)}px`);
  }

  const schedule = () => { if (!raf) raf = requestAnimationFrame(measure); };
  const onFocus = () => { writer.classList.add('is-writing'); schedule(); };
  const onBlur = () => writer.classList.remove('is-writing');

  ta.addEventListener('input', schedule);
  ta.addEventListener('keyup', schedule);
  ta.addEventListener('click', schedule);
  ta.addEventListener('focus', onFocus);
  ta.addEventListener('blur', onBlur);
  document.addEventListener('selectionchange', schedule);
  window.addEventListener('resize', schedule);
  fitManuscript(ta);
  if (document.fonts?.ready) document.fonts.ready.then(() => { fitManuscript(ta); schedule(); });
  schedule();

  return {
    destroy() {
      cancelAnimationFrame(raf);
      document.removeEventListener('selectionchange', schedule);
      window.removeEventListener('resize', schedule);
      mirror.remove();
    },
  };
}
