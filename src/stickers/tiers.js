// 스티커 등급 규칙
//  - 같은 장소를 다른 날 다시 방문할 때마다 한 단계씩 오른다. (하루에 한 번만 방문으로 센다)
//  - 1회 일반, 2회 브론즈, 3회 실버, 4회 플래티넘, 5회 이상 다이아
//  - 한정판은 '받은 시각'으로 정해지며 등급과 별개로 테두리를 바꾼다.
export const TIERS = [
  { id: 'common', name: '일반', visits: 1 },
  { id: 'bronze', name: '브론즈', visits: 2 },
  { id: 'silver', name: '실버', visits: 3 },
  { id: 'platinum', name: '플래티넘', visits: 4 },
  { id: 'diamond', name: '다이아', visits: 5 },
];
export const EDITIONS = {
  starlight: { id: 'starlight', name: '별빛 한정판', window: '20:00 – 05:00', desc: '백금 테두리에 별가루' },
  redblack: { id: 'redblack', name: '레드블랙 한정판', window: '23:00 – 01:00', desc: '검은 우주에 레드 벨벳' },
};

export function tierForVisits(n) {
  const idx = Math.max(0, Math.min(TIERS.length - 1, n - 1));
  return TIERS[idx].id;
}
export const tierName = (id) => TIERS.find((t) => t.id === id)?.name || id;
export const tierRank = (id) => TIERS.findIndex((t) => t.id === id);

/** 받은 시각의 한정판. 레드블랙 시간창이 별빛보다 우선한다. */
export function editionAt(date) {
  const h = date.getHours();
  if (h >= 23 || h < 1) return 'redblack';
  if (h >= 20 || h < 5) return 'starlight';
  return null;
}
