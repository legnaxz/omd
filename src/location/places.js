// 장소 데이터. 좌표(lat/lng)를 함께 두어 나중에 GPS 결과를 가장 가까운 장소에 붙일 수 있게 한다.
// theme 값은 src/domain/themes.js 의 키와 같다.
export const PRESET_PLACES = [
  {
    id: 'gangnam-office', theme: 'office',
    country: '대한민국', city: '서울', district: '강남구', street: '테헤란로 152', landmark: '사무실',
    short: '강남 사무실', en: 'GANGNAM · OFFICE', lat: 37.5006, lng: 127.0364,
  },
  {
    id: 'gyeongbokgung', theme: 'palace',
    country: '대한민국', city: '서울', district: '종로구', street: '사직로 161', landmark: '경복궁',
    short: '경복궁', en: 'GYEONGBOKGUNG · SEOUL', lat: 37.5796, lng: 126.977,
  },
  {
    id: 'haeundae', theme: 'sea',
    country: '대한민국', city: '부산', district: '해운대구', street: '해운대해변로 264', landmark: '해운대 해수욕장',
    short: '해운대', en: 'HAEUNDAE · BUSAN', lat: 35.1587, lng: 129.1604,
  },
  {
    id: 'jeju', theme: 'forest',
    country: '대한민국', city: '제주', district: '서귀포시', street: '중산간 오름길', landmark: '오름과 삼나무숲',
    short: '제주', en: 'JEJU · OREUM', lat: 33.3617, lng: 126.5292,
  },
  {
    id: 'tokyo', theme: 'alley',
    country: '일본', city: '도쿄', district: '신주쿠', street: '오모이데 요코초', landmark: '골목 선술집 거리',
    short: '도쿄', en: 'SHINJUKU · TOKYO', lat: 35.6938, lng: 139.6995,
  },
  {
    id: 'paris', theme: 'city',
    country: '프랑스', city: '파리', district: '7구', street: '샹 드 마르스', landmark: '에펠탑 앞 잔디',
    short: '파리', en: 'CHAMP DE MARS · PARIS', lat: 48.8556, lng: 2.2986,
  },
];

export function findPlace(state, id) {
  return PRESET_PLACES.find((p) => p.id === id) || state.customPlaces.find((p) => p.id === id) || null;
}

export function allPlaces(state) {
  return [...PRESET_PLACES, ...state.customPlaces];
}

/** 직접 입력한 장소를 장소 객체로 만든다. 같은 입력이면 같은 id가 나온다. */
export function makeCustomPlace({ country, city, district, street, landmark, theme, lat, lng }) {
  const clean = (s) => String(s || '').trim().slice(0, 40);
  const p = {
    country: clean(country) || '어딘가', city: clean(city), district: clean(district),
    street: clean(street), landmark: clean(landmark) || clean(street) || clean(city) || '이름 없는 장소',
    theme: theme || 'city', custom: true,
  };
  p.short = p.landmark;
  p.en = [p.city, p.country].filter(Boolean).join(' · ').toUpperCase();
  p.id = 'custom-' + [p.country, p.city, p.district, p.street, p.landmark].join('|')
    .split('').reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0), 2166136261).toString(36);
  if (Number.isFinite(lat) && Number.isFinite(lng)) { p.lat = lat; p.lng = lng; }
  return p;
}

/** 두 좌표 사이 거리(m) */
export function distance(a, b) {
  const R = 6371e3, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
