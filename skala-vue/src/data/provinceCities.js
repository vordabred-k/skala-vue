// 시도(province) 코드 <-> OpenWeatherMap 조회에 쓸 대표 관측도시 매핑.
// koreaProvinces.js(지도 좌표, 자동생성)와 분리해서 손으로 관리한다.
// id가 있는 6곳(서울/대전/부산/인천/강원-강릉/제주)은 기존 라우트(/weather/:cityId)가 있는
// "지역별 날씨 현황" 카드 6개와 그대로 대응되고, 나머지 10곳은 지도 드로어 전용으로만 쓰인다.
export const PROVINCE_CITIES = [
  { provinceCode: 'seoul', id: 'city_01', name: '서울', engName: 'Seoul' },
  { provinceCode: 'daejeon', id: 'city_02', name: '대전', engName: 'Daejeon' },
  { provinceCode: 'busan', id: 'city_03', name: '부산', engName: 'Busan' },
  { provinceCode: 'incheon', id: 'city_04', name: '인천', engName: 'Incheon' },
  { provinceCode: 'gangwon', id: 'city_05', name: '강릉', engName: 'Gangneung' },
  { provinceCode: 'jeju', id: 'city_06', name: '제주', engName: 'Jeju' },
  { provinceCode: 'gyeonggi', id: 'city_07', name: '수원', engName: 'Suwon' },
  { provinceCode: 'chungbuk', id: 'city_08', name: '청주', engName: 'Cheongju' },
  { provinceCode: 'chungnam', id: 'city_09', name: '천안', engName: 'Cheonan' },
  { provinceCode: 'jeonbuk', id: 'city_10', name: '전주', engName: 'Jeonju' },
  { provinceCode: 'jeonnam', id: 'city_11', name: '목포', engName: 'Mokpo' },
  { provinceCode: 'gyeongbuk', id: 'city_12', name: '안동', engName: 'Andong' },
  { provinceCode: 'gyeongnam', id: 'city_13', name: '창원', engName: 'Changwon' },
  { provinceCode: 'gwangju', id: 'city_14', name: '광주', engName: 'Gwangju' },
  { provinceCode: 'daegu', id: 'city_15', name: '대구', engName: 'Daegu' },
  { provinceCode: 'ulsan', id: 'city_16', name: '울산', engName: 'Ulsan' },
]

// "지역별 날씨 현황" 카드/상세보기 라우트가 있는 원래 6개 도시
export const MAIN_CITY_IDS = ['city_01', 'city_02', 'city_03', 'city_04', 'city_05', 'city_06']
