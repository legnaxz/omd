// 위치 공급자(Location Provider) 계층.
// 앱의 나머지 부분은 "장소 객체"만 받는다. 그 장소가 수동 선택에서 왔는지 GPS에서 왔는지는 여기서만 안다.
//
//   ManualProvider  : 프리셋 선택, 직접 입력 (지금 사용)
//   GeoProvider     : navigator.geolocation → 가까운 프리셋 매칭 → (선택) 역지오코딩 어댑터
//
// 실제 GPS를 붙일 때는 GeoProvider 에 reverseGeocode 어댑터만 넣으면 된다. 자세한 방법은 README 참고.
import { PRESET_PLACES, distance, makeCustomPlace } from './places.js';

export const ManualProvider = {
  id: 'manual',
  /** 프리셋 또는 직접 입력값으로 장소를 돌려준다 */
  async resolve({ placeId, custom } = {}) {
    if (custom) return makeCustomPlace(custom);
    return PRESET_PLACES.find((p) => p.id === placeId) || PRESET_PLACES[0];
  },
};

/**
 * @param {object} opts
 * @param {number} [opts.matchRadius] 이 거리(m) 안의 프리셋은 그 장소로 본다
 * @param {(coords:{lat:number,lng:number}) => Promise<null|{country,city,district,street,landmark,theme}>} [opts.reverseGeocode]
 *        역지오코딩 어댑터. 카카오 로컬, 네이버, Google Geocoding 등을 감싸 넣는다.
 */
export function createGeoProvider({ matchRadius = 600, reverseGeocode = null } = {}) {
  return {
    id: 'geo',
    available: typeof navigator !== 'undefined' && 'geolocation' in navigator,
    async resolve() {
      const coords = await new Promise((ok, fail) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => ok({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          (err) => fail(err),
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
        );
      });
      // 1) 등록된 장소 근처라면 그 장소
      const nearest = PRESET_PLACES
        .map((p) => ({ p, d: distance(coords, p) }))
        .sort((a, b) => a.d - b.d)[0];
      if (nearest && nearest.d <= matchRadius) return nearest.p;
      // 2) 역지오코딩 어댑터가 있으면 주소를 채운다
      if (reverseGeocode) {
        const addr = await reverseGeocode(coords);
        if (addr) return makeCustomPlace({ ...addr, ...coords, theme: addr.theme || guessTheme(addr) });
      }
      // 3) 없으면 좌표만 가진 장소
      return makeCustomPlace({
        country: '현재 위치', city: `${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}`,
        landmark: '지금 여기', theme: 'city', ...coords,
      });
    },
  };
}

/** 주소 문자열로 테마를 대략 추정한다 (역지오코딩 결과용) */
export function guessTheme(addr) {
  const s = Object.values(addr).join(' ');
  if (/궁|궐|한옥|사찰|절/.test(s)) return 'palace';
  if (/해수욕장|해변|바다|항|beach/i.test(s)) return 'sea';
  if (/숲|산|오름|공원|forest|park/i.test(s)) return 'forest';
  if (/골목|시장|요코초|alley|market/i.test(s)) return 'alley';
  if (/빌딩|타워|오피스|사무|office/i.test(s)) return 'office';
  return 'city';
}
