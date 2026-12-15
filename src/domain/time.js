// 시간 관련 규칙. 시간대(slot)와 한정판 시간창을 한 곳에서 정의한다.
export function resolveNow(settings) {
  const d = new Date();
  if (settings?.timeMode === 'manual' && /^\d{1,2}:\d{2}$/.test(settings.manualTime || '')) {
    const [h, m] = settings.manualTime.split(':').map(Number);
    d.setHours(h, m, 0, 0);
  }
  return d;
}

export const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** 새벽 / 낮 / 노을 / 밤 */
export function slotOf(d) {
  const h = d.getHours();
  if (h >= 5 && h < 7) return 'dawn';
  if (h >= 7 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'sunset';
  return 'night';
}
export const SLOT_NAMES = { dawn: '새벽', day: '낮', sunset: '노을', night: '밤' };

const WD = ['일', '월', '화', '수', '목', '금', '토'];
const WD_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
export const fmtTime = (d) => {
  const h = d.getHours();
  return `${h < 12 ? '오전' : '오후'} ${h % 12 === 0 ? 12 : h % 12}:${pad(d.getMinutes())}`;
};
export const fmtDate = (d) => `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`;
export const fmtDot = (d) => `${d.getFullYear()}. ${pad(d.getMonth() + 1)}. ${pad(d.getDate())}`;
export const weekdayEn = (d) => WD_EN[d.getDay()];
