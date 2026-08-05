import axios from 'axios'
import { KOREA_PROVINCES } from '../data/koreaProvinces'
import { WARNING_TYPES } from '../data/warningTypes'

// 기상청_기상특보 조회서비스 (공공데이터포털, https://www.data.go.kr/data/15000415/openapi.do)
// 오퍼레이션/파라미터/응답 필드는 공식 "오픈API 활용가이드" 문서 기준.
// dev 서버에서는 vite.config.js의 프록시(/api/kma -> https://apis.data.go.kr)를 거쳐 CORS를 우회한다.
// GitHub Pages 같은 정적 배포에는 이 프록시가 없어 실제 호스트로 바로 요청하지만,
// 공공데이터포털 API는 브라우저 직접 호출에 CORS를 허용하지 않는 경우가 많아 이 기능(특보 지도)은
// 배포 환경에서 로딩 실패로 표시될 수 있다 (호출부의 기존 에러 처리로 안전하게 대체됨).
const client = axios.create({
  baseURL: import.meta.env.DEV
    ? '/api/kma/1360000/WthrWrnInfoService'
    : 'https://apis.data.go.kr/1360000/WthrWrnInfoService',
  timeout: 8000,
})

function getServiceKey() {
  const raw = import.meta.env.VITE_KMA_API_KEY
  if (!raw) {
    throw new Error(
      'VITE_KMA_API_KEY가 설정되지 않았습니다. .env.local에 공공데이터포털에서 발급받은 일반 인증키를 입력하세요.',
    )
  }
  // 공공데이터포털은 Encoding/Decoding 두 형태의 키를 발급하는데, axios가 파라미터를 자동으로
  // URL 인코딩하기 때문에 이미 인코딩된 키(%2B, %3D 같은 문자 포함)를 그대로 넣으면 이중 인코딩되어
  // 인증에 실패한다. 어느 쪽을 넣어도 안전하도록 인코딩된 형태면 한 번 디코딩해서 원본으로 되돌린다.
  return raw.includes('%') ? decodeURIComponent(raw) : raw
}

function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}${m}${d}`
}

// 시도명 키워드(끝의 "특별자치도/광역시/특별시/도" 등을 뗀 형태)로 areaName을 매칭한다.
// [특보코드조회]의 areaName은 "남해서부동쪽먼바다" 같은 해상 구역명도 섞여 있어 완전 일치가 아니라
// 포함 여부로 판단한다.
const PROVINCE_KEYWORDS = KOREA_PROVINCES.map((p) => ({
  code: p.code,
  keyword: p.name.replace(/(특별자치도|특별자치시|광역시|특별시|도)$/, ''),
}))

function matchProvinceCode(areaName) {
  if (!areaName) return null
  const found = PROVINCE_KEYWORDS.find((p) => areaName.includes(p.keyword))
  return found?.code ?? null
}

function extractPage(data) {
  // 인증키가 잘못되었거나 미등록된 경우 등 공통 오류는 정상 응답과 다른
  // <OpenAPI_ServiceResponse><cmmMsgHeader> 포맷으로 내려온다.
  const cmmHeader = data?.OpenAPI_ServiceResponse?.cmmMsgHeader
  if (cmmHeader) {
    throw new Error(
      `기상청 API 인증/요청 오류: ${cmmHeader.returnAuthMsg ?? cmmHeader.errMsg ?? '알 수 없는 오류'}`,
    )
  }

  // 정상 응답의 resultCode는 문서 표에는 "00", 실제 예제에는 "0"으로 나와 있어 둘 다 허용한다.
  const resultCode = data?.response?.header?.resultCode
  if (resultCode !== undefined && !['0', '00', 0].includes(resultCode)) {
    const resultMsg = data?.response?.header?.resultMsg
    throw new Error(`기상청 API 오류(${resultCode}): ${resultMsg ?? '알 수 없는 오류'}`)
  }

  const body = data?.response?.body
  const rawItems = body?.items?.item
  const items = !rawItems ? [] : Array.isArray(rawItems) ? rawItems : [rawItems]
  const totalCount = Number(body?.totalCount ?? items.length)
  return { items, totalCount }
}

// 발표/해제 등 발표코드(command) 중 "현재 발효 중"으로 볼 수 있는 상태
const ACTIVE_COMMANDS = new Set(['1', '3', '7']) // 1발표, 3연장, 7변경발표

const PAGE_SIZE = 100
const MAX_PAGES = 20 // 안전장치 - 최대 2,000건까지만 (폭염 특보만 필터링하므로 통상 이보다 훨씬 적다)

// getPwnCd는 페이지당 최대 결과 수(numOfRows)가 있어, 활성 특보가 numOfRows보다 많으면
// 첫 페이지만 받을 경우 최신 상태가 아니라 잘려나간 일부만 보고 "실제 기상청 데이터와 다르게"
// 보일 수 있다. totalCount를 보고 남은 페이지를 전부 받아온다.
async function fetchAllPages(params) {
  let all = []
  let pageNo = 1
  let totalCount = Infinity

  while (all.length < totalCount && pageNo <= MAX_PAGES) {
    const { data } = await client.get('/getPwnCd', {
      params: { ...params, pageNo, numOfRows: PAGE_SIZE },
    })
    const { items, totalCount: total } = extractPage(data)
    totalCount = total
    if (items.length === 0) break
    all = all.concat(items)
    pageNo += 1
  }

  return all
}

// 현재 발효 중인 특보 중 지정한 종류(warningTypeCode)의 항목만 시도 단위로 집계한다.
// [특보코드조회](getPwnCd)는 최근 발표/해제 이력을 그대로 돌려주므로, 최근 7일치에서
// 구역(areaCode)별 가장 최신 레코드만 남겨 "지금 발효 중인지"를 재구성한다.
// warningTypeCode: src/data/warningTypes.js 의 code (1강풍 2호우 3한파 4건조 7태풍 8대설 9황사 12폭염 13열대야)
// 반환 형태: { [provinceCode]: { level: 'warning' | 'watch', message } }
export async function fetchWarningsByProvince(warningTypeCode) {
  const typeLabel = WARNING_TYPES.find((t) => t.code === warningTypeCode)?.label ?? '특보'

  const today = new Date()
  const weekAgo = new Date(today)
  weekAgo.setDate(weekAgo.getDate() - 7)

  const items = await fetchAllPages({
    ServiceKey: getServiceKey(),
    dataType: 'JSON',
    warningType: warningTypeCode,
    fromTmFc: formatDate(weekAgo),
    toTmFc: formatDate(today),
  })

  const latestByArea = new Map()
  for (const item of items) {
    const key = item.areaCode ?? item.areaName
    const prev = latestByArea.get(key)
    if (!prev || String(item.tmFc) > String(prev.tmFc)) {
      latestByArea.set(key, item)
    }
  }

  const result = {}
  for (const item of latestByArea.values()) {
    if (String(item.cancel) === '1') continue // 취소된 특보
    if (!ACTIVE_COMMANDS.has(String(item.command))) continue // 해제(2/8) 등은 제외

    const code = matchProvinceCode(item.areaName)
    if (!code) continue

    // warnStress: 0-주의보, 1-경보, 2-중대경보 (경보/중대경보는 같은 'warning' 단계로 표시)
    const level = String(item.warnStress) === '0' ? 'watch' : 'warning'
    const message = `${item.areaName} ${typeLabel}${level === 'warning' ? '경보' : '주의보'}`

    const existing = result[code]
    if (!existing || (existing.level === 'watch' && level === 'warning')) {
      result[code] = { level, message }
    }
  }

  return result
}
