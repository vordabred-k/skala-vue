// 기상청_기상특보 조회서비스 [특보코드조회](getPwnCd)의 warningType 코드 중
// 해상 전용(5-폭풍해일, 6-풍랑)을 뺀 육상 관련 9종. 지도 캐러셀에서 화살표로 순환한다.
// icon은 WeatherIcon.vue의 기존 타입 중 의미상 가장 가까운 것을 재사용한다(새 아이콘을 안 그림).
export const WARNING_TYPES = [
  { code: 12, label: '폭염', icon: 'heatwave' },
  { code: 2, label: '호우', icon: 'rainy' },
  { code: 7, label: '태풍', icon: 'typhoon' },
  { code: 1, label: '강풍', icon: 'typhoon' },
  { code: 8, label: '대설', icon: 'snowy' },
  { code: 3, label: '한파', icon: 'snowy' },
  { code: 9, label: '황사', icon: 'cloudy' },
  { code: 4, label: '건조', icon: 'cloudy' },
  { code: 13, label: '열대야', icon: 'heatwave' },
]
