import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { fetchWarningsByProvince } from '../services/kmaWeatherWarningService'
import { fetchCurrentWeather, fetchForecast } from '../services/openWeatherService'
import { PROVINCE_CITIES } from '../data/provinceCities'

// 홈 대시보드(히어로/배경/지역목록/주간예보/특보지도)가 공유하는 상태.
// App.vue의 nav bar 배경, KoreaWarningMap 등 WeatherHomeView 바깥에서도 같은 상태를 읽는다.
//
// [요구사항] 온도/시간대별·주간 예보는 전부 OpenWeatherMap 실시간 데이터로 채운다 (목업 없음).
// 16개 시도 대표도시(provinceCities.js)를 병렬로 조회해 weatherList를 구성하고,
// 그중 6개(서울/대전/부산/인천/강릉/제주)만 홈 화면의 "지역별 날씨 현황" 카드로 노출한다.
export const useWeatherStore = defineStore('weather', () => {
  // 히어로에 표시 중인 지역의 날씨. 최초 로딩 전에는 null (스켈레톤으로 처리)
  const weatherData = ref(null)

  // 지금 몇 시인지로 낮/노을/밤을 구분
  const currentHour = ref(new Date().getHours())

  const timeOfDay = computed(() => {
    const hour = currentHour.value
    if (hour >= 17 && hour < 19) return 'sunset'
    if (hour >= 19 || hour < 6) return 'night'
    return 'day'
  })

  // 히어로/배경 그라데이션: 시간대(낮/노을/밤) x condition(화창/흐림/비/눈) 조합별로 색을 따로 준비해둔다.
  const bgGradientMap = {
    day: {
      화창: 'linear-gradient(180deg, #4fc3f7, #2196f3)',
      흐림: 'linear-gradient(180deg, #90a4ae, #607d8b)',
      비: 'linear-gradient(180deg, #37474f, #263238)',
      눈: 'linear-gradient(180deg, #b3e5fc, #4fc3f7)',
    },
    sunset: {
      화창: 'linear-gradient(180deg, #ff7e5f, #7c2d59)',
      흐림: 'linear-gradient(180deg, #c98a8a, #5c4a63)',
      비: 'linear-gradient(180deg, #5c4a6b, #2d2438)',
      눈: 'linear-gradient(180deg, #d9a8c9, #6b5b8a)',
    },
    night: {
      화창: 'linear-gradient(180deg, #0d1b2a, #1b263b)',
      흐림: 'linear-gradient(180deg, #2c3440, #1a1f26)',
      비: 'linear-gradient(180deg, #141e2e, #05070a)',
      눈: 'linear-gradient(180deg, #1a2740, #232a4d)',
    },
  }

  const bgGradient = computed(() => {
    const table = bgGradientMap[timeOfDay.value] ?? bgGradientMap.day
    const condition = weatherData.value?.condition ?? '화창'
    return table[condition] ?? table['화창']
  })

  // 그래프 선 색상도 같은 (시간대 x condition) 조합으로 맞춰준다
  const lineColorMap = {
    day: { 화창: '#FB8C00', 흐림: '#78909C', 비: '#2196F3', 눈: '#4FC3F7' },
    sunset: { 화창: '#FFD54F', 흐림: '#FFAB91', 비: '#B39DDB', 눈: '#F48FB1' },
    night: { 화창: '#82B1FF', 흐림: '#90A4AE', 비: '#64B5F6', 눈: '#B39DDB' },
  }

  const lineColor = computed(() => {
    const table = lineColorMap[timeOfDay.value] ?? lineColorMap.day
    const condition = weatherData.value?.condition ?? '화창'
    return table[condition] ?? table['화창']
  })

  const showSunGlow = computed(
    () => timeOfDay.value === 'day' && weatherData.value?.condition === '화창',
  )

  // 16개 시도 대표도시의 실시간 날씨 (로딩 전엔 빈 배열)
  const weatherList = ref([])
  const citiesLoading = ref(false)
  const citiesError = ref('')

  async function loadAllCities() {
    citiesLoading.value = true
    citiesError.value = ''

    const settled = await Promise.allSettled(
      PROVINCE_CITIES.map(async (city) => {
        const [current, forecast] = await Promise.all([
          fetchCurrentWeather(city.engName),
          fetchForecast(city.engName),
        ])
        return {
          id: city.id,
          name: city.name,
          provinceCode: city.provinceCode,
          ...current,
          ...forecast,
        }
      }),
    )

    const succeeded = settled.filter((r) => r.status === 'fulfilled').map((r) => r.value)

    if (succeeded.length === 0) {
      citiesError.value =
        settled.find((r) => r.status === 'rejected')?.reason?.message ??
        '실시간 날씨 정보를 불러오지 못했습니다.'
    } else {
      weatherList.value = succeeded
      const seoul = succeeded.find((c) => c.id === 'city_01')
      selectCity(seoul ?? succeeded[0])
    }

    citiesLoading.value = false
  }

  // [요구사항] 지역을 클릭하면 히어로/주간예보 영역이 그 지역의 날씨로 바뀐다
  function selectCity(city) {
    weatherData.value = { ...city }
  }

  // 특보지도(KoreaWarningMap) - 타입별 { [provinceCode]: {level, message} } 캐시.
  // 화살표로 타입을 바꿀 때마다 그 타입만 새로 불러오고, 이미 본 타입은 재요청하지 않는다.
  const warningsByType = ref({})
  const warningsLoadingType = ref(null)
  const warningsError = ref('')

  async function loadWarnings(code, { force = false } = {}) {
    if (warningsByType.value[code] && !force) return
    warningsLoadingType.value = code
    warningsError.value = ''
    try {
      const data = await fetchWarningsByProvince(code)
      warningsByType.value = { ...warningsByType.value, [code]: data }
    } catch (err) {
      warningsError.value = err?.message ?? '특보 정보를 불러오지 못했습니다.'
    } finally {
      warningsLoadingType.value = null
    }
  }

  // 히어로 alert 배너: 이미 캐시된 특보 타입 중 현재 지역(province)에 해당하는 게 있으면 보여준다.
  // 아직 지도에서 그 타입을 한 번도 안 봤으면(캐시에 없으면) 억지로 더 불러오지 않고 그냥 숨긴다.
  const heroAlert = computed(() => {
    const code = weatherData.value?.provinceCode
    if (!code) return null
    for (const entryMap of Object.values(warningsByType.value)) {
      const found = entryMap[code]
      if (found) return found
    }
    return null
  })

  return {
    weatherData,
    currentHour,
    timeOfDay,
    bgGradient,
    lineColor,
    showSunGlow,
    weatherList,
    citiesLoading,
    citiesError,
    loadAllCities,
    selectCity,
    warningsByType,
    warningsLoadingType,
    warningsError,
    loadWarnings,
    heroAlert,
  }
})
