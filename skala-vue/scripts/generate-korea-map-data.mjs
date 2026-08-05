// 한반도 시도 단위 지도(KoreaHeatwaveMap.vue)에 쓸 SVG path 데이터를 미리 계산해
// src/data/koreaProvinces.js 로 출력하는 1회성 생성 스크립트.
//
// 실행: node scripts/generate-korea-map-data.mjs
//
// 원본 좌표는 southkorea/southkorea-maps(GADM 기반, 16개 시도 - 2012년 설치된
// 세종특별자치시는 이 데이터셋에 없어 지도에서 생략하고 충청남도로 흡수해 이해한다)의
// GeoJSON을 내려받아, Douglas-Peucker로 좌표를 단순화하고 등장방형(equirectangular)
// 투영으로 SVG viewBox 좌표로 변환한다.

const GEOJSON_URL =
  'https://raw.githubusercontent.com/southkorea/southkorea-maps/master/gadm/json/skorea-provinces-geo.json'

const VIEW_WIDTH = 640
const SIMPLIFY_EPSILON_DEG = 0.01 // 약 1km 수준까지 좌표 단순화

// GADM의 로마자 표기(NAME_1) -> 실제 한글 시도명 / 지도 코드 매핑
const PROVINCE_INFO = {
  Seoul: { code: 'seoul', name: '서울특별시' },
  Busan: { code: 'busan', name: '부산광역시' },
  Daegu: { code: 'daegu', name: '대구광역시' },
  Incheon: { code: 'incheon', name: '인천광역시' },
  Gwangju: { code: 'gwangju', name: '광주광역시' },
  Daejeon: { code: 'daejeon', name: '대전광역시' },
  Ulsan: { code: 'ulsan', name: '울산광역시' },
  'Gyeonggi-do': { code: 'gyeonggi', name: '경기도' },
  'Gangwon-do': { code: 'gangwon', name: '강원도' },
  'Chungcheongbuk-do': { code: 'chungbuk', name: '충청북도' },
  'Chungcheongnam-do': { code: 'chungnam', name: '충청남도' },
  'Jeollabuk-do': { code: 'jeonbuk', name: '전라북도' },
  'Jeollanam-do': { code: 'jeonnam', name: '전라남도' },
  'Gyeongsangbuk-do': { code: 'gyeongbuk', name: '경상북도' },
  'Gyeongsangnam-do': { code: 'gyeongnam', name: '경상남도' },
  Jeju: { code: 'jeju', name: '제주특별자치도' },
}

// Douglas-Peucker 다각형 단순화 (points: [lon, lat][])
function simplify(points, epsilon) {
  if (points.length < 3) return points

  const sqEpsilon = epsilon * epsilon

  function sqSegDist(p, a, b) {
    let [x, y] = a
    let dx = b[0] - x
    let dy = b[1] - y
    if (dx !== 0 || dy !== 0) {
      const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy)
      if (t > 1) {
        x = b[0]
        y = b[1]
      } else if (t > 0) {
        x += dx * t
        y += dy * t
      }
    }
    dx = p[0] - x
    dy = p[1] - y
    return dx * dx + dy * dy
  }

  function simplifyDPStep(pts, first, last, out) {
    let maxDist = sqEpsilon
    let index = -1
    for (let i = first + 1; i < last; i++) {
      const dist = sqSegDist(pts[i], pts[first], pts[last])
      if (dist > maxDist) {
        index = i
        maxDist = dist
      }
    }
    if (index > -1) {
      if (index - first > 1) simplifyDPStep(pts, first, index, out)
      out.push(pts[index])
      if (last - index > 1) simplifyDPStep(pts, index, last, out)
    }
  }

  const last = points.length - 1
  const out = [points[0]]
  simplifyDPStep(points, 0, last, out)
  out.push(points[last])
  return out
}

function ringsOf(geometry) {
  if (geometry.type === 'Polygon') return geometry.coordinates
  if (geometry.type === 'MultiPolygon') return geometry.coordinates.flat()
  return []
}

function polygonArea(ring) {
  // 신발끈 공식 (부호 있는 면적) - 최대 링(외곽선) 판별 및 라벨 좌표 계산용
  let area = 0
  for (let i = 0; i < ring.length - 1; i++) {
    area += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
  }
  return area / 2
}

function ringCentroid(ring) {
  let cx = 0
  let cy = 0
  let area = 0
  for (let i = 0; i < ring.length - 1; i++) {
    const [x0, y0] = ring[i]
    const [x1, y1] = ring[i + 1]
    const cross = x0 * y1 - x1 * y0
    area += cross
    cx += (x0 + x1) * cross
    cy += (y0 + y1) * cross
  }
  area *= 0.5
  if (area === 0) return ring[0]
  cx /= 6 * area
  cy /= 6 * area
  return [cx, cy]
}

async function main() {
  console.log('GeoJSON 다운로드 중...')
  const res = await fetch(GEOJSON_URL)
  if (!res.ok) throw new Error(`GeoJSON 다운로드 실패: ${res.status}`)
  const geojson = await res.json()

  // 1차 패스: 모든 좌표를 단순화하고, 전체 bounding box를 구한다
  let lonMin = Infinity
  let lonMax = -Infinity
  let latMin = Infinity
  let latMax = -Infinity

  const provinces = []

  for (const feature of geojson.features) {
    const info = PROVINCE_INFO[feature.properties.NAME_1]
    if (!info) {
      console.warn('매핑 정보 없음, 건너뜀:', feature.properties.NAME_1)
      continue
    }

    const rawRings = ringsOf(feature.geometry)
    const simplifiedRings = rawRings.map((ring) => simplify(ring, SIMPLIFY_EPSILON_DEG))

    for (const ring of simplifiedRings) {
      for (const [lon, lat] of ring) {
        if (lon < lonMin) lonMin = lon
        if (lon > lonMax) lonMax = lon
        if (lat < latMin) latMin = lat
        if (lat > latMax) latMax = lat
      }
    }

    // 라벨 좌표는 가장 면적이 큰 링(=본토, 섬들이 아닌)의 중심점을 사용
    let largestRing = simplifiedRings[0]
    let largestArea = 0
    for (const ring of simplifiedRings) {
      const area = Math.abs(polygonArea(ring))
      if (area > largestArea) {
        largestArea = area
        largestRing = ring
      }
    }
    const [labelLon, labelLat] = ringCentroid(largestRing)

    provinces.push({ ...info, rings: simplifiedRings, labelLon, labelLat })
  }

  const lonSpan = lonMax - lonMin
  const latSpan = latMax - latMin
  const latMid = (latMin + latMax) / 2
  // 위도 압축 보정(cos) 후 종횡비를 유지해 세로 길이를 계산
  const aspect = latSpan / (lonSpan * Math.cos((latMid * Math.PI) / 180))
  const viewHeight = Math.round(VIEW_WIDTH * aspect)

  function project([lon, lat]) {
    const x = ((lon - lonMin) / lonSpan) * VIEW_WIDTH
    const y = ((latMax - lat) / latSpan) * viewHeight
    return [Math.round(x * 100) / 100, Math.round(y * 100) / 100]
  }

  let totalPoints = 0
  const output = provinces.map((p) => {
    const d = p.rings
      .map((ring) => {
        totalPoints += ring.length
        const projected = ring.map(project)
        return `M${projected.map(([x, y]) => `${x},${y}`).join('L')}Z`
      })
      .join(' ')
    const [labelX, labelY] = project([p.labelLon, p.labelLat])
    return { code: p.code, name: p.name, path: d, labelX, labelY }
  })

  console.log(`단순화 후 총 좌표점: ${totalPoints}, viewBox: 0 0 ${VIEW_WIDTH} ${viewHeight}`)

  const fileContent = `// 이 파일은 scripts/generate-korea-map-data.mjs 로 자동 생성되었다. 직접 수정하지 말 것.
// 좌표 출처: southkorea/southkorea-maps (GADM), 세종특별자치시는 원본에 없어 생략(충청남도로 흡수해 이해).
export const KOREA_MAP_VIEWBOX = '0 0 ${VIEW_WIDTH} ${viewHeight}'

export const KOREA_PROVINCES = ${JSON.stringify(output, null, 2)}
`

  const outPath = new URL('../src/data/koreaProvinces.js', import.meta.url)
  const fs = await import('node:fs/promises')
  await fs.mkdir(new URL('../src/data/', import.meta.url), { recursive: true })
  await fs.writeFile(outPath, fileContent, 'utf-8')
  console.log('작성 완료:', outPath.pathname)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
