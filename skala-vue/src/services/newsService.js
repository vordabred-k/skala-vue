import axios from 'axios'

// Google News RSS - 별도 API 키 없이 실제 기사 헤드라인/언론사/발행일을 가져올 수 있는 유일한 방법.
// dev 서버에서는 vite.config.js의 프록시(/api/news -> https://news.google.com)를 거쳐 CORS를 우회한다.
// GitHub Pages 같은 정적 배포에는 이 프록시가 없어 실제 호스트로 바로 요청하지만, news.google.com은
// 브라우저 직접 호출용 CORS를 허용하지 않아 배포 환경에서는 로딩 실패로 표시될 수 있다
// (호출부의 기존 에러 처리로 안전하게 대체됨).
const client = axios.create({
  baseURL: import.meta.env.DEV ? '/api/news' : 'https://news.google.com',
  timeout: 8000,
})

// query로 검색한 관련 기사 상위 count건을 {headline, source, publishedAt, link}로 반환.
export async function fetchTopArticles(query, count = 2) {
  const { data: xmlText } = await client.get('/rss/search', {
    params: { q: query, hl: 'ko', gl: 'KR', ceid: 'KR:ko' },
    responseType: 'text',
  })

  const doc = new DOMParser().parseFromString(xmlText, 'application/xml')
  if (doc.querySelector('parsererror')) {
    throw new Error('뉴스 응답을 해석할 수 없습니다.')
  }

  const items = Array.from(doc.querySelectorAll('item')).slice(0, count)

  return items.map((item) => {
    const rawTitle = item.querySelector('title')?.textContent ?? ''
    const source = item.querySelector('source')?.textContent ?? ''
    const link = item.querySelector('link')?.textContent ?? ''
    const pubDate = item.querySelector('pubDate')?.textContent ?? ''

    // 구글 뉴스 제목 끝엔 " - 언론사명"이 중복으로 붙어 있어, source와 겹치면 떼어낸다
    const suffix = ` - ${source}`
    const headline = source && rawTitle.endsWith(suffix) ? rawTitle.slice(0, -suffix.length) : rawTitle

    return {
      headline,
      source,
      publishedAt: pubDate ? new Date(pubDate) : null,
      link,
    }
  })
}
