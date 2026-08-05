import axios from 'axios'

// OpenWeatherMap Current Weather / 5 day-3 hour Forecast (무료 티어)
// dev 서버에서는 vite.config.js의 프록시(/api/owm -> https://api.openweathermap.org)를 거치고,
// GitHub Pages 같은 정적 배포(서버 프록시가 없는 환경)에서는 실제 호스트로 바로 요청한다.
// OpenWeatherMap은 공개 API라 브라우저 직접 호출에도 CORS를 허용해 이 방식이 그대로 동작한다.
const client = axios.create({
  baseURL: import.meta.env.DEV ? '/api/owm' : 'https://api.openweathermap.org',
  timeout: 8000,
})

function getApiKey() {
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY
  if (!key) {
    throw new Error(
      'VITE_OPENWEATHER_API_KEY가 설정되지 않았습니다. .env.local에 OpenWeatherMap API 키를 입력하세요.',
    )
  }
  return key
}

// weather[0].main -> 앱 내부에서 쓰는 4버킷(화창/흐림/비/눈) + WeatherIcon 타입
const CONDITION_MAP = {
  Clear: { condition: '화창', icon: 'sunny' },
  Clouds: { condition: '흐림', icon: 'cloudy' },
  Rain: { condition: '비', icon: 'rainy' },
  Drizzle: { condition: '비', icon: 'rainy' },
  Thunderstorm: { condition: '비', icon: 'rainy' },
  Snow: { condition: '눈', icon: 'snowy' },
}

function mapCondition(main) {
  return CONDITION_MAP[main] ?? { condition: '흐림', icon: 'cloudy' }
}

// 도시의 현재 날씨. engName은 "Seoul" 같은 영문 도시명(국가코드 KR을 붙여 질의).
export async function fetchCurrentWeather(engName) {
  const { data } = await client.get('/data/2.5/weather', {
    params: { q: `${engName},KR`, units: 'metric', lang: 'kr', appid: getApiKey() },
  })

  const { condition, icon } = mapCondition(data.weather?.[0]?.main)

  return {
    temp: Math.round(data.main.temp),
    tempMax: Math.round(data.main.temp_max),
    tempMin: Math.round(data.main.temp_min),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    windSpeed: data.wind?.speed ?? 0,
    condition,
    icon,
    status: data.weather?.[0]?.description ?? condition,
  }
}

// 5일치 3시간 간격 예보를 시간대별(앞부분 5개)과 날짜별(최고/최저 집계)로 가공해서 반환.
// 무료 티어에는 진짜 일별(daily) 예보가 없어서, 3시간 데이터를 날짜별로 묶어 만든다
// (그래서 "weekly"라도 보통 5~6일치만 나온다).
export async function fetchForecast(engName) {
  const { data } = await client.get('/data/2.5/forecast', {
    params: { q: `${engName},KR`, units: 'metric', lang: 'kr', appid: getApiKey() },
  })

  const list = data.list ?? []

  const hourly = list.slice(0, 5).map((entry) => {
    const { icon } = mapCondition(entry.weather?.[0]?.main)
    const date = new Date(entry.dt * 1000)
    return {
      time: `${date.getHours()}시`,
      icon,
      temp: Math.round(entry.main.temp),
      rain: Math.round((entry.pop ?? 0) * 100),
    }
  })

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const byDate = new Map()
  for (const entry of list) {
    const date = new Date(entry.dt * 1000)
    const dateKey = date.toDateString()
    if (!byDate.has(dateKey)) {
      byDate.set(dateKey, { date, temps: [], mains: [], pops: [] })
    }
    const bucket = byDate.get(dateKey)
    bucket.temps.push(entry.main.temp)
    bucket.mains.push(entry.weather?.[0]?.main)
    bucket.pops.push(entry.pop ?? 0)
  }

  const weekly = Array.from(byDate.values()).map((bucket) => {
    const dateOnly = new Date(bucket.date)
    dateOnly.setHours(0, 0, 0, 0)
    const offset = Math.round((dateOnly.getTime() - today.getTime()) / 86400000)

    // 그날 가장 많이 등장한 날씨 상태를 대표 아이콘으로 사용
    const counts = {}
    for (const main of bucket.mains) counts[main] = (counts[main] ?? 0) + 1
    const representativeMain = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0]
    const { icon } = mapCondition(representativeMain)

    return {
      offset,
      icon,
      tempMax: Math.round(Math.max(...bucket.temps)),
      tempMin: Math.round(Math.min(...bucket.temps)),
      rain: Math.round(Math.max(...bucket.pops) * 100),
    }
  })

  return { hourly, weekly }
}
