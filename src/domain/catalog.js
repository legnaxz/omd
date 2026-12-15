// 다이어리 구성 요소. 속지와 스티커팩 일부는 코인으로 구매한다.
export const COVERS = [
  { id: 'cognac', name: '코냑 소가죽', base: '#7b3f1f', hi: '#b06a3c', lo: '#3f1c0c' },
  { id: 'oxblood', name: '옥스블러드', base: '#4b1219', hi: '#7f2a30', lo: '#22070a' },
  { id: 'forest', name: '포레스트 그린', base: '#1e3a2b', hi: '#3c6149', lo: '#0c1a12' },
  { id: 'navy', name: '미드나잇 네이비', base: '#1a2438', hi: '#34476a', lo: '#0a0f1b' },
  { id: 'noir', name: '누아르 블랙', base: '#151316', hi: '#3a363c', lo: '#060507' },
  { id: 'bone', name: '본 아이보리', base: '#d9ceb6', hi: '#f2ead8', lo: '#9e927a' },
];

export const RINGS = [
  { id: 'gold', name: '샴페인 골드', stops: ['#5e4418', '#e9cf8e', '#a7823e', '#fff1c8', '#7a5a22'] },
  { id: 'silver', name: '실버', stops: ['#55595e', '#eef1f4', '#9aa0a6', '#ffffff', '#6b7075'] },
  { id: 'rose', name: '로즈 골드', stops: ['#5e3027', '#f0bfae', '#b27463', '#ffe4da', '#7c4537'] },
  { id: 'gunmetal', name: '건메탈', stops: ['#1b1d21', '#7d838c', '#3b3f46', '#a8aeb6', '#24272c'] },
  { id: 'black', name: '매트 블랙', stops: ['#050505', '#3a3a3c', '#141415', '#58585b', '#0a0a0a'] },
];

// price 0 = 기본 제공
export const PAPERS = [
  { id: 'manuscript', name: '원고지', price: 0, note: '20칸 원고지, 주홍 괘선' },
  { id: 'lined', name: '줄지', price: 0, note: '여백선이 있는 줄 노트' },
  { id: 'grid', name: '모눈', price: 0, note: '5mm 모눈' },
  { id: 'dot', name: '도트', price: 20, note: '5mm 점 격자' },
  { id: 'hanji', name: '한지', price: 40, note: '닥나무 섬유결이 보이는 한지' },
  { id: 'pinkcheck', name: '핑크 체크', price: 40, note: '로즈 깅엄 체크' },
  { id: 'black', name: '검정 속지', price: 60, note: '은색 잉크로 쓰는 흑지' },
  { id: 'holo', name: '홀로그램 속지', price: 120, note: '빛에 따라 무지개가 흐르는 펄지' },
];
export const PAPER_AUTO = 'auto';

export const PACKS = [
  { id: 'gloss', name: '글로시 비닐', price: 0, note: '투명 코팅 광택, 기본 팩' },
  { id: 'washi', name: '마스킹테이프', price: 0, note: '스티커를 테이프로 붙인 느낌' },
  { id: 'matte', name: '매트 크라프트', price: 30, note: '반사 없는 종이 질감' },
  { id: 'prism', name: '프리즘 포일', price: 80, note: '두 겹 홀로그램, 가장 화려함' },
];

export const START_COINS = 40;
export const COIN_RULES = {
  firstPage: { at: 60, coins: 10 },     // 한 페이지에 60자를 넘기면 +10
  longPage: { every: 400, coins: 5, max: 3 }, // 400자마다 +5, 최대 3번
};
