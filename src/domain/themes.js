// 장소 테마. 장소의 성격(theme 키) + 시간대(slot) + 한정 시간창(edition)이 겹쳐 최종 분위기가 된다.
export const THEMES = {
  office: {
    name: '오피스 원고지', desc: '유리창 너머 빌딩, 원고지 위의 차가운 형광',
    shape: 'arch', paper: 'manuscript', stamp: '#24406b', tape: '#9fb3c8',
    ambient: '118,152,205', accent: '#9fbde3',
  },
  palace: {
    name: '한지와 기와', desc: '기와 지붕의 곡선, 단청, 은은한 한지',
    shape: 'scallop', paper: 'hanji', stamp: '#a3271c', tape: '#c8a77a',
    ambient: '214,158,96', accent: '#d3ad6d',
  },
  sea: {
    name: '바다', desc: '수평선의 빛과 파도의 줄',
    shape: 'blob', paper: 'lined', stamp: '#1d4f7a', tape: '#8fb8c4',
    ambient: '72,160,186', accent: '#8ccad8',
  },
  forest: {
    name: '숲과 오름', desc: '삼나무, 돌담, 부드러운 오름의 선',
    shape: 'leaf', paper: 'grid', stamp: '#2f5a3a', tape: '#a9b78f',
    ambient: '112,160,104', accent: '#a7c493',
  },
  alley: {
    name: '골목', desc: '좁은 하늘, 붉은 등, 젖은 바닥의 반사',
    shape: 'flower', paper: 'dot', stamp: '#8c1d2b', tape: '#c48a7e',
    ambient: '214,96,78', accent: '#e39a7a',
  },
  city: {
    name: '도시', desc: '아연 지붕, 철탑, 저녁의 금빛',
    shape: 'petal', paper: 'lined', stamp: '#3d3550', tape: '#a8a1b8',
    ambient: '160,138,200', accent: '#c6b4e6',
  },
  snow: {
    name: '눈', desc: '소리 없는 흰 들판과 침엽수',
    shape: 'cloud', paper: 'grid', stamp: '#3b5e80', tape: '#b8c8d6',
    ambient: '170,196,226', accent: '#cfe0f2',
  },
  sunset: {
    name: '노을', desc: '낮게 깔린 해, 길게 늘어진 구름',
    shape: 'blob', paper: 'lined', stamp: '#9a3c22', tape: '#d6a37f',
    ambient: '236,134,84', accent: '#f0b085',
  },
};
export const THEME_KEYS = Object.keys(THEMES);

/** 시간대에 따라 주변광(ambient) 밝기를 바꾼다 */
export const SLOT_LIGHT = { dawn: 0.2, day: 0.26, sunset: 0.24, night: 0.14 };
