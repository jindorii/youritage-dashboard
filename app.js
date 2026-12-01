/* ────────────────────────────────────────────────────────────
   유리티지(@youritage) 크리에이터 대시보드
   정적 페이지 · 외부 요청 없음(fetch는 같은 저장소의 data/history.json 하나)
   ──────────────────────────────────────────────────────────── */
'use strict';

const TRACKS = {
  wellness: {
    key: 'wellness',
    name: '웰니스·기능의학',
    emoji: '🌿',
    cmd: '/youritage-wellness',
    cmdFile: 'youritage-wellness.md',
    tone: '논문·근거 기반 차분한 전문가 톤',
    toneRule: '결론을 먼저 단정하지 않고 "근거가 말하는 범위"를 밝힌다. 왜 그런지(원리) → 생활 적용(오늘 할 일) 순서로 말한다.',
    hooks: [
      '수면의 질, 영양제보다 먼저 볼 게 있습니다',
      '하루 3분, 이 순서만 바꿔도 아침이 달라집니다',
      '몸이 보내는 신호를 읽는 기준 하나만 알려드릴게요'
    ],
    tags: ['기능의학', '웰니스', '건강습관', '자기돌봄', '근거기반'],
    evidenceLine: '근거 범위를 함께 적습니다',
    cta: '같이 해보고 싶으면 저장해 두세요. 다음 편에서 이어서 정리할게요.',
    disclaimer: '개인적으로 공부하며 정리한 내용이고, 진단·처방을 대신하지 않습니다.'
  },
  gonggu: {
    key: 'gonggu',
    name: '공구·브랜드 리뷰',
    emoji: '🛒',
    cmd: '/youritage-gonggu',
    cmdFile: 'youritage-gonggu.md',
    tone: '실사용 후기·성분·혜택 강조 구어체',
    toneRule: '실사용 장면을 먼저, 성분·혜택은 짧게 끊어서. 조건(가격·기간·구성)은 숫자 그대로 옮긴다.',
    hooks: [
      '이거 사려고 줄 서는 이유, 써보고 알았어요',
      '공구 끝나기 전에 꼭 비교해 볼 것 세 가지',
      '한 달 써보고 남은 솔직한 후기만 말할게요'
    ],
    tags: ['공동구매', '공구', '브랜드커넥트', '실사용후기', '솔직리뷰'],
    evidenceLine: '성분·사용감을 짧게 끊어서',
    cta: '공구 기간과 링크는 프로필에 걸어 둘게요. 궁금한 건 댓글로 물어봐 주세요.',
    disclaimer: '제품을 제공받아 작성한 후기이고, 느낀 점은 제 기준에서 정리했습니다.'
  },
  community: {
    key: 'community',
    name: '육아·엄마 커뮤니티',
    emoji: '🤍',
    cmd: '/youritage-community',
    cmdFile: 'youritage-community.md',
    tone: '따뜻한 공감·일상 톤',
    toneRule: '공감 먼저, 해결은 작게. 아이·가족의 하루 장면에서 시작해 엄마들 사이 언어로 말한다.',
    hooks: [
      '엄마들, 이거 저만 몰랐던 거 아니죠?',
      '두돌 아이 키우면서 진짜 도움 된 건 이거였어요',
      '육아하다 보면 하루가 이렇게 흘러가더라고요'
    ],
    tags: ['육아맘', '엄마일상', '육아공감', '가족건강', '두돌아이'],
    evidenceLine: '우리 집 이야기로 풀어냅니다',
    cta: '다들 어떻게 하고 있는지 댓글로 알려 주세요. 저도 배우고 싶어요.',
    disclaimer: '우리 집 기준의 기록이라 집집마다 다를 수 있어요.'
  }
};

const PLATFORMS = {
  reels: { key: 'reels', name: '인스타 릴스', spec: '9:16 · 15~35초', ratio: '9:16', kind: 'video', len: '15~35초' },
  feed: { key: 'feed', name: '피드 캡션', spec: '4:5 · 캡션 + 캐러셀 6~10장', ratio: '4:5', kind: 'carousel', len: '캐러셀 6~10장' },
  shorts: { key: 'shorts', name: '유튜브 쇼츠', spec: '9:16 · 20~40초', ratio: '9:16', kind: 'video', len: '20~40초' },
  longform: { key: 'longform', name: '유튜브 롱폼', spec: '16:9 · 4~12분', ratio: '16:9', kind: 'long', len: '4~12분' }
};

/* 카테고리 — 제품명·링크·가이드라인 글자에서만 판별 */
const CATEGORIES = [
  { id: 'mist', re: /(미스트|mist)/i, label: '미스트·보습 케어',
    scene: '세안 직후, 건조해지는 오후에 한 번 뿌리는 장면',
    point: '수분·산뜻함, 휴대하고 다니기 좋은지',
    proof: '성분 구성이 단순한지, 향이 있는지' },
  { id: 'deo', re: /(데오드란트|deodorant|무향|체취|땀)/i, label: '바디·데오드란트 케어',
    scene: '외출 전 겨드랑이에 한 번, 하루 끝에 다시 확인하는 장면',
    point: '무향 여부, 끈적임, 옷에 묻는지',
    proof: '자극 성분이 있는지, 사용 부위 주의사항' },
  { id: 'skincare', re: /(스킨|토너|세럼|앰플|크림|로션|에센스|선크림|자외선)/i, label: '스킨케어',
    scene: '저녁 세안 후 마지막 단계에 바르는 장면',
    point: '발림성·흡수, 다음 날 아침 느낌',
    proof: '핵심 성분과 함량 표기 여부' },
  { id: 'gut', re: /(유산균|프로바이오틱스|장건강|배변|소화)/i, label: '장 건강·유산균',
    scene: '아침 공복 또는 식후에 챙겨 먹는 장면',
    point: '보관 방법, 섭취 편의성, 맛',
    proof: '균주·보장균수 표기, 섭취 주의 대상' },
  { id: 'drink', re: /(진저샷|샷|주스|착즙|음료|차|티백|스무디)/i, label: '식음료',
    scene: '아침 공복에 한 병, 출근 준비하며 마시는 장면',
    point: '맛·당도, 카페인 여부, 보관 기간',
    proof: '원료 원산지, 첨가물 여부' },
  { id: 'vitamin', re: /(비타민|영양제|미네랄|오메가|루테인|콜라겐|마그네슘|철분)/i, label: '영양제',
    scene: '아침 식사 뒤 한 알 챙기는 장면',
    point: '크기·냄새, 하루 몇 알인지',
    proof: '함량 표기, 섭취 시 주의사항' },
  { id: 'sleep', re: /(수면|숙면|잠|코르티솔|호르몬|멜라토닌|스트레스)/i, label: '수면·호르몬 리듬',
    scene: '잠들기 전 30분, 아침에 눈 뜨자마자 하는 장면',
    point: '생활 습관 순서, 오늘부터 바꿀 한 가지',
    proof: '근거 문헌·강의 출처를 함께 적기' },
  { id: 'food', re: /(발효|밥상|반찬|김치|된장|식품|먹거리)/i, label: '발효·집밥',
    scene: '아이 밥상 차리는 장면, 냉장고 정리하는 장면',
    point: '재료와 손이 가는 시간',
    proof: '보관법·섭취 시기' },
  { id: 'baby', re: /(아이|아기|육아|키즈|어린이|유아)/i, label: '육아·아이 케어',
    scene: '아이와의 아침 준비, 저녁 목욕 뒤 장면',
    point: '아이 반응, 엄마 손이 얼마나 줄었는지',
    proof: '연령 기준, 안전 표기' },
  { id: 'generic', re: /$^/, label: '제품·콘텐츠',
    scene: '실제로 쓰는 장면 한 컷',
    point: '왜 이걸 골랐는지 한 줄',
    proof: '확인된 정보만' }
];

/* 예시 3종 */
const EXAMPLES = [
  {
    id: 'atocura',
    chip: '아토큐라 아큐데오 미스트',
    mode: 'collab',
    track: 'gonggu',
    platform: 'reels',
    url: 'https://search.naver.com/search.naver?query=아토큐라+아큐데오+미스트',
    memo: [
      '- 캠페인: 브랜드커넥트 「아큐데오 Active 바이오액티브 리프레쉬 미스트」 + 「아큐데오 D 천연 데오드란트 무향 스프레이」',
      '- 상태: 수락 대기 — 브랜드 가이드라인 미수령',
      '- 수수료: 30%',
      '- 진행가: 12,500~14,500원 (본품 기준, 확정 전)',
      '- 구성·기간: 미정 — 가이드라인 수령 후 확정',
      '- 참고: 리뷰 53건 · 평점 4.92 (캠페인 페이지 표기)',
      '- 유의: 수락·가이드라인 확정 전이므로 가격·기간을 캡션에 쓰지 않는다'
    ].join('\n'),
    hint: '브랜드커넥트 수락 대기 건 — 협업 모드로 채웠어요. 확정 전이라 가격·기간은 캡션에서 비웁니다.'
  },
  {
    id: 'tigermorning',
    chip: '타이거모닝 진저샷 공구',
    mode: 'collab',
    track: 'gonggu',
    platform: 'shorts',
    url: 'https://search.naver.com/search.naver?query=타이거모닝+진저샷',
    memo: [
      '- 제안: 스타일매치 역제안 — 「타이거모닝 진저샷 오리지널」 또는 「프레스샷 F」',
      '- 제품 정보: 국산 생강·사과 착즙, 무카페인·무당 / 프레스샷 F는 온누리스토어·고려제약 액상 멀티비타민',
      '- 운영: 스타일매치가 상세페이지·결제 지원, 브랜드가 배송·CS 담당',
      '- 희망 조건: 어떤 제품을 어떤 조건으로 진행할지는 내가 정한다 (협의 전)',
      '- 가격·수수료·기간: 협의 전 — 아직 없음',
      '- 유의: 조건 확정 전이므로 금액·기간 문구는 비워 둔다'
    ].join('\n'),
    hint: '스타일매치 역제안 건이에요. 조건이 확정되지 않아 금액 자리는 〔확인 필요〕로 남깁니다.'
  },
  {
    id: 'sleep',
    chip: '기능의학 수면·호르몬 카드뉴스',
    mode: 'content',
    track: 'wellness',
    platform: 'feed',
    url: '',
    memo: [
      '- 주제: 수면의 질을 떨어뜨리는 생활 요인 3가지 · 코르티솔 리듬과 호르몬',
      '- 형식: 카드뉴스 8장 (근거 → 원리 → 오늘 할 일)',
      '- 근거: IFM APM(Hormone) 강의 정리, 교과서 수준 일반 원칙',
      '- 금지: 질병 치료·개선 단정, 특정 제품 효능 연결',
      '- 남길 것: 개인 학습 정리임을 캡션 마지막 줄에'
    ].join('\n'),
    hint: '내 콘텐츠(웰니스 정보) 예시예요. 링크 없이 가이드라인만으로 만듭니다.'
  }
];

/* 내장 이력 — data/history.json 을 못 읽을 때 쓰는 fallback */
const HISTORY_FALLBACK = {
  updated: '2026-12-01',
  items: [
    {
      date: '2026-12-01',
      title: '아토큐라 「아큐데오 Active 미스트」 · 「아큐데오 D 데오드란트 무향」',
      status: '대기 — 수락·가이드라인 필요 (수수료 30%)',
      statusType: 'wait',
      mode: 'collab', track: 'gonggu', platform: 'reels',
      url: 'https://search.naver.com/search.naver?query=아토큐라+아큐데오+미스트',
      memo: EXAMPLES[0].memo,
      note: '브랜드커넥트 · 진행가 12,500~14,500원(확정 전) · 리뷰 53건/평점 4.92'
    },
    {
      date: '2026-11-30',
      title: '타이거모닝 진저샷 · 프레스샷 F (스타일매치 역제안)',
      status: '협의 전 — 제품·조건 선택 대기',
      statusType: 'open',
      mode: 'collab', track: 'gonggu', platform: 'shorts',
      url: 'https://search.naver.com/search.naver?query=타이거모닝+진저샷',
      memo: EXAMPLES[1].memo,
      note: 'Stylmatch 역제안 · 상세페이지·결제 지원, 배송·CS는 브랜드 · 수수료·기간 미정'
    },
    {
      date: '2026-12-01',
      title: '기능의학 수면·호르몬 카드뉴스 (내 콘텐츠)',
      status: '초안 전 — 근거 출처 정리 필요',
      statusType: 'wait',
      mode: 'content', track: 'wellness', platform: 'feed',
      url: '',
      memo: EXAMPLES[2].memo,
      note: '카드뉴스 8장 구성 · IFM APM(Hormone) 강의 정리 · 치료·효능 단정 금지'
    }
  ]
};

/* ── 상태 ───────────────────────────────────────── */
const state = {
  mode: 'content',
  track: 'wellness',
  platform: 'reels',
  lastResult: null
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.prototype.slice.call(document.querySelectorAll(sel));

/* ── 유틸 ───────────────────────────────────────── */
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}
function pick(arr, seed) { return arr[hash(seed) % arr.length]; }
function pad2(n) { return String(n).padStart(2, '0'); }
function todayKST() {
  const d = new Date(Date.now() + 9 * 3600 * 1000);
  return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
}

/* ── 링크·메모 분석 ─────────────────────────────── */
const URL_STOP = new Set([
  'www', 'com', 'co', 'kr', 'net', 'org', 'io', 'shop', 'store', 'product', 'products', 'goods',
  'item', 'items', 'detail', 'details', 'index', 'html', 'htm', 'https', 'http', 'naver', 'search',
  'query', 'amp', 'utm_source', 'utm_medium', 'utm_campaign', 'p', 'no', 'id', 'view', 'brand'
]);

function urlKeywords(url) {
  const out = { domain: '', words: [] };
  if (!url) return out;
  const raw = String(url).trim();
  let host = '', pathname = '', search = '';
  try {
    const u = new URL(/^[a-z]+:\/\//i.test(raw) ? raw : 'https://' + raw);
    host = u.hostname; pathname = u.pathname; search = u.search;
  } catch (e) {
    const m = raw.match(/^(?:[a-z]+:\/\/)?([^\/?#\s]+)([^?#]*)(?:\?([^#]*))?/i);
    if (!m) return out;
    host = m[1] || ''; pathname = m[2] || ''; search = m[3] ? '?' + m[3] : '';
  }
  out.domain = host.replace(/^www\./, '');
  const seen = new Set();
  const push = (value) => {
    if (!value) return;
    String(value).split(/[\/\+\s,|·.]+/).forEach((tok) => {
      const w = tok.replace(/[-_]+/g, ' ').trim();
      if (!w || w.length < 2) return;
      if (!/[가-힣a-zA-Z]/.test(w)) return;
      const low = w.toLowerCase();
      if (URL_STOP.has(low) || seen.has(low)) return;
      seen.add(low);
      out.words.push(w);
    });
  };
  // 쿼리 (검색 URL·제휴 링크)
  const params = {};
  String(search).replace(/^\?/, '').split('&').forEach((pair) => {
    const i = pair.indexOf('=');
    if (i <= 0) return;
    try {
      const k = decodeURIComponent(pair.slice(0, i));
      params[k] = decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' '));
    } catch (e) { /* ignore */ }
  });
  ['query', 'keyword', 'q', 'search_query', 'k', 'searchword'].forEach((key) => {
    if (params[key]) push(params[key]);
  });
  String(pathname).split('/').filter(Boolean).forEach((seg) => {
    let dec = seg;
    try { dec = decodeURIComponent(seg); } catch (e) { /* ignore */ }
    push(dec);
  });
  return out;
}

function parseMemo(raw) {
  const lines = String(raw || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const res = { price: '', period: '', items: [], benefits: [], cautions: [], facts: [], lines };
  const unknown = /(미정|없음|없다|확정 전|협의 전|추후|미수령|아직)/;
  lines.forEach((line) => {
    const bare = line.replace(/^[-•*·]\s*/, '');
    // 내부 지시문·"미정" 줄은 상품 정보가 아니므로 캡션으로 옮기지 않는다
    const isMeta = /(캡션|문구에|문장에|비워 ?둔다|쓰지 않는다|넣지 않는다)/.test(bare);
    const isPending = /(미정|미수령|확정 전|협의 전|아직 없음)/.test(bare) && !/\d[\d,]{2,}\s*원/.test(bare);
    const collect = !isMeta && !isPending;
    if (!res.price) {
      const m = bare.match(/(\d[\d,]{2,}\s*[~\-–]\s*\d[\d,]{2,}\s*원)/) || bare.match(/(\d[\d,]{2,}\s*원)/);
      if (m && /(가격|판매가|정가|진행가|금액|원)/.test(bare) && !unknown.test(m[0])) res.price = m[0].replace(/\s+/g, '');
    }
    if (!res.period && /(기간|까지|부터|~\s*\d|\d{1,2}\s*\/\s*\d{1,2})/.test(bare)) {
      const m = bare.match(/\d{1,2}\s*\/\s*\d{1,2}\s*[~\-–]\s*\d{1,2}\s*\/\s*\d{1,2}/) ||
                bare.match(/\d{1,2}월\s*\d{1,2}일\s*[~\-–]\s*\d{1,2}월\s*\d{1,2}일/);
      if (m) res.period = m[0].replace(/\s+/g, '');
      else if (/기간\s*[:：]/.test(bare)) {
        const v = bare.split(/[:：]/).slice(1).join(':').trim();
        if (v && !unknown.test(v)) res.period = v;
      }
    }
    if (/(구성|포함|증정|세트)/.test(bare) && collect) res.items.push(stripLabel(bare));
    if (/(혜택|쿠폰|할인|무료배송|적립|사은품)/.test(bare) && collect) res.benefits.push(stripLabel(bare));
    if (/(유의|주의|금지|불가|한정|환불|교환|제외)/.test(bare) && collect) res.cautions.push(stripLabel(bare));
    if (/(참고|리뷰|평점|제안|운영|근거|형식|주제|캠페인|상태|수수료)/.test(bare)) res.facts.push(bare);
  });
  return res;
}

function guessProduct(url, memo, parsed) {
  const kw = urlKeywords(url);
  const tidy = (s) => {
    let v = String(s || '').split(/\s[·/|]\s|\s\(/)[0].trim();
    if (v.length > 28) v = v.slice(0, 28).trim();
    return v;
  };
  const fromUrl = tidy(kw.words.slice(0, 3).join(' '));
  if (fromUrl && fromUrl.length >= 2) {
    return { name: fromUrl, source: 'url', domain: kw.domain, words: kw.words };
  }
  // 메모에서 「」 또는 제품/캠페인 줄
  const src = String(memo || '');
  const quoted = src.match(/[「『"“]([^」』"”]{2,40})[」』"”]/);
  if (quoted) return { name: tidy(quoted[1]), source: 'memo', domain: kw.domain, words: kw.words };
  const line = (parsed.lines || []).find((l) => /(제품|캠페인|주제|제안)/.test(l));
  if (line) {
    const after = line.split(/[:：]/).slice(1).join(':').trim().replace(/^[「『"]|[」』"]$/g, '');
    if (after) return { name: tidy(after), source: 'memo', domain: kw.domain, words: kw.words };
  }
  return { name: '', source: 'none', domain: kw.domain, words: kw.words };
}

function detectCategory(text) {
  for (const c of CATEGORIES) {
    if (c.id !== 'generic' && c.re.test(text)) return c;
  }
  return CATEGORIES[CATEGORIES.length - 1];
}

function analyze() {
  const url = $('#urlInput').value.trim();
  const memo = $('#memoInput').value.trim();
  const parsed = parseMemo(memo);
  const prod = guessProduct(url, memo, parsed);
  const name = prod.name || '';
  const cat = detectCategory([name, memo, url].join(' '));
  return {
    url, memo, parsed, name, nameSource: prod.source, domain: prod.domain,
    urlWords: prod.words, cat,
    track: TRACKS[state.track], platform: PLATFORMS[state.platform], mode: state.mode
  };
}

/* ── ② 대본·컷 구성 ─────────────────────────────── */
function hookFor(a) {
  return pick(a.track.hooks, a.name || a.cat.label + a.track.key);
}

function seedOf(a) { return a.name || a.cat.label + '|' + a.track.key + '|' + a.platform.key; }

function videoScript(a) {
  const t = a.track, cat = a.cat, seed = seedOf(a);
  const isProduct = !!(a.parsed.price || a.parsed.items.length || a.parsed.benefits.length || a.domain);
  const p = a.platform.key === 'shorts'
    ? { a: '0–5초', b: '5–12초', c: '12–26초', d: '26–32초', e: '32–40초', total: '20~40초' }
    : { a: '0–3초', b: '3–9초', c: '9–18초', d: '18–27초', e: '27–35초', total: '15~35초' };
  const hook = hookFor(a);
  const hook2 = t.hooks[(hash(seed) + 1) % t.hooks.length];
  const name = a.name || '〔제품명〕';
  const prop = isProduct ? '손에 ' + name : '손에 〔소품〕';
  const lines = [];

  lines.push('[구성 요약]');
  lines.push('· 길이 ' + p.total + ' / 9:16 세로 · 첫 1초에 자막으로 훅');
  lines.push('· 대사는 ' + (t.key === 'wellness' ? '짧은 단정 대신 근거의 범위를 밝히는 문장' :
    t.key === 'gonggu' ? '구어체 한 문장씩, 자막은 더 짧게' : '공감 문장으로 시작해 작은 팁으로 닫기'));
  lines.push('');

  lines.push('[' + p.a + '] 훅 — 스크롤을 붙잡는 한 문장');
  lines.push('· 화면: 얼굴 클로즈업 → ' + prop + ' (배경은 창가 자연광)');
  lines.push('· 자막: "' + hook + '"');
  lines.push('· 나레이션: "' + hook2 + '"');
  lines.push('');

  lines.push('[' + p.b + '] 문제·공감 — ' + (t.key === 'wellness' ? '왜 이걸 먼저 봐야 하는지' :
    t.key === 'gonggu' ? '내가 겪은 불편' : '우리 집 하루의 장면'));
  lines.push('· 화면: ' + cat.scene);
  lines.push('· 자막: "' + (t.key === 'community' ? '요즘 우리 집은 이래요' :
    t.key === 'gonggu' ? '이거 하나 때문에 하루가 달라졌어요' : '이 부분을 먼저 짚고 갑니다') + '"');
  lines.push('· 나레이션: 1문장. 숫자·수치 없이 상황만.');
  lines.push('');

  lines.push('[' + p.c + '] ' + (isProduct ? '근거·제품 — ' + cat.label : '근거·원리 — ' + cat.label));
  lines.push('· 화면: ' + (isProduct
    ? '제품 클로즈업 → 라벨/성분 표기 3초 → 손에 올려 보이는 컷'
    : '인서트 화면(키워드 자막) → 손 제스처로 3가지 짚기'));
  lines.push('· 자막: "' + cat.point + '"');
  lines.push('· 나레이션: ' + (t.key === 'wellness'
    ? '"근거가 말하는 범위까지만 말씀드릴게요." 이후 〔논문·강의 출처〕를 화면 하단에 작게.'
    : t.key === 'gonggu'
      ? '"제가 확인한 건 ' + cat.proof + ' 정도예요." (확인 안 한 건 말하지 않기)'
      : '"저는 이렇게 쓰고 있어요."'));
  if (a.parsed.items.length) {
    lines.push('· 자막 보조: ' + a.parsed.items[0]);
  }
  lines.push('');

  lines.push('[' + p.d + '] ' + (isProduct ? '사용 장면 3컷' : '생활 적용 3컷') + ' — 같은 동작을 각도만 바꿔');
  lines.push('· 컷1: ' + cat.scene);
  lines.push('· 컷2: ' + (isProduct ? '손 동작 클로즈업 (제형·질감이 보이게)' : '손·노트 클로즈업 (체크리스트 쓰는 손)'));
  lines.push('· 컷3: 아이/가족 또는 아침 책상 등 생활 맥락 컷');
  lines.push('· 자막: ' + (t.key === 'gonggu' ? '가격·기간은 마지막 컷에서 한 번만' : '문장 없이 소리·질감만'));
  lines.push('');

  lines.push('[' + p.e + '] CTA + 고지');
  lines.push('· 화면: 정면, ' + (isProduct ? '제품 들고' : '두 손 모으고') + ' 3초 유지');
  lines.push('· 자막: "' + t.cta + '"');
  lines.push('· 고지: ' + (a.mode === 'collab' || t.key === 'gonggu'
    ? '"브랜드커넥트를 통해 제품을 제공받았습니다" — 화면 하단 고정 2초'
    : '"' + t.disclaimer + '" — 하단 작게'));
  lines.push('');
  lines.push('[촬영 메모]');
  lines.push('· 세로 9:16, 자막은 화면 위쪽 1/3에 (인스타 UI가 아래를 가림)');
  lines.push('· 목소리는 ' + (t.key === 'wellness' ? '조금 느리게, 문장 사이 0.5초 쉼' : '한 문장에 한 호흡, 추임새 1~2번'));
  lines.push('· 같은 동작 3회 촬영 후 가장 자연스러운 컷 사용');
  return lines.join('\n');
}

function carouselScript(a) {
  const t = a.track, cat = a.cat;
  const name = a.name || '〔제품명〕';
  const isProduct = !!(a.parsed.price || a.parsed.items.length || a.parsed.benefits.length || a.domain);
  const many = (a.parsed.items.length + a.parsed.facts.length + a.parsed.benefits.length) >= 3;
  const slides = [];
  slides.push({ t: '표지', b: '한 줄 제목 + 사진 1장 (배경 위 글자, 8~12자)\n제목안: "' + shortTitle(a) + '"' });
  slides.push({ t: '2장 · 문제', b: t.key === 'wellness'
    ? '독자가 이미 느끼는 신호 2가지 + "이 순서로 보면 정리가 됩니다"'
    : '내가 겪은 장면 한 컷 + 짧은 문장 1줄' });
  slides.push({ t: '3장 · 기준', b: '고르는 기준 3개 (번호로) — ' + cat.point + ' 기준으로' });
  slides.push({ t: '4장 · 근거/원리', b: t.key === 'wellness'
    ? '왜 그런지 1컷. 출처는 하단 작게 〔논문·강의명〕'
    : '성분·원료 표 한 컷 (확인된 것만)' });
  if (isProduct) {
    slides.push({ t: '5장 · 제품 소개', b: name + ' — 무슨 제품인지 1문장 + 정면 컷' });
  } else {
    slides.push({ t: '5장 · 핵심 정리', b: name + ' — 세 문장으로 요약 (① 원인 ② 원리 ③ 오늘 할 일)' });
  }
  slides.push({ t: '6장 · 사용법/장면', b: cat.scene + ' 사진 2장 (전/후 아님, 과정 컷)' });
  if (isProduct) {
    if (many) {
      slides.push({ t: '7장 · 조건 정리', b: (a.parsed.price ? '가경 ' + a.parsed.price : '가경 〔가이드라인 확인〕') +
        ' · ' + (a.parsed.period ? '기간 ' + a.parsed.period : '기간 〔가이드라인 확인〕') +
        (a.parsed.items.length ? '\n' + a.parsed.items.slice(0, 2).join('\n') : '') });
    } else {
      slides.push({ t: '7장 · 짧은 후기', b: '내가 느낀 점 2줄 (주관 경험으로) — 확인 안 한 효능 금지' });
    }
    slides.push({ t: (many ? '8' : '7') + '장 · 주의/안내', b: a.parsed.cautions.length
      ? a.parsed.cautions.slice(0, 2).join('\n')
      : '대상·보관·섭취 주의사항 중 확인된 것만 1줄' });
  } else {
    slides.push({ t: '7장 · 흔한 오해', b: '많이들 반대로 아는 것 1가지 + 정정 한 문장 (근거 있는 것만)' });
    slides.push({ t: '8장 · 오늘 할 일', b: '5분 안에 할 수 있는 행동 1개 (돈 안 드는 것 먼저)' });
  }
  slides.push({ t: (isProduct ? (many ? '9' : '8') : '9') + '장 · CTA', b: '"' + t.cta + '"\n고지: ' + (a.mode === 'collab' || t.key === 'gonggu'
    ? '브랜드커넥트로 제품을 제공받아 작성' : t.disclaimer) });

  const out = [];
  out.push('[구성 요약]');
  out.push('· 4:5 정사각 캐러셀 ' + slides.length + '장 (6~10장 범위) · 1장에 한 메시지');
  out.push('· 표지는 글자 12자 이내, 나머지 장은 사진 1 + 문장 2 이내');
  out.push('· 마지막 장 고지 필수');
  out.push('');
  slides.forEach((s, i) => {
    out.push('[' + s.t + ']');
    out.push(s.b);
    out.push('');
  });
  out.push('[디자인 메모]');
  out.push('· 배경 크림(#FBF6F1) + 코랄 포인트(#E85D3F) 한 색만');
  out.push('· 폰트: 제목 굵게, 본문 2줄 이내, 여백 넉넉히');
  out.push('· 5장 이하로 줄이지 말 것: 저장·재저장 유도는 8장 근처가 좋음');
  return out.join('\n');
}

function longformScript(a) {
  const t = a.track, cat = a.cat;
  const name = a.name || '〔제품명〕';
  const out = [];
  out.push('[구성 요약]');
  out.push('· 16:9 · 4~12분 · 챕터 6개 (각 1~2분)');
  out.push('· 도입 30초에 결론의 방향만 예고 (결론 단정 금지)');
  out.push('');
  out.push('[00:00–01:00] 인트로 · 이 이야기를 하는 이유');
  out.push('· "' + hookFor(a) + '" 로 시작 → 오늘 다룰 범위 3개 예고');
  out.push('· 자기소개 1줄: 유리티지 / 간호사·보건통계 전공, 기능의학 공부 중 (사실만)');
  out.push('');
  out.push('[01:00–02:30] 문제 정의 · 왜 지금 이 주제인가');
  out.push('· 오늘의 장면: ' + cat.scene);
  out.push('');
  out.push('[02:30–05:00] 본론 1 · 원리와 근거');
  out.push('· ' + (t.key === 'wellness' ? '근거 2~3개를 순서대로. 각 근거마다 "무엇을 말하고 무엇은 말하지 않는지"' : '성분·원료·구성 설명 (확인된 자료만)'));
  out.push('· 화면: 슬라이드 3장 (요약 → 근거 → 한계)');
  out.push('');
  out.push('[05:00–07:30] 본론 2 · 실제 사용/적용');
  out.push('· ' + name + ' 사용 흐름 · ' + cat.point);
  out.push('· 자막으로 확인된 수치만 표기, 모르면 말하지 않기');
  out.push('');
  out.push('[07:30–09:30] 반론·주의사항');
  out.push('· ' + (a.parsed.cautions.length ? a.parsed.cautions.slice(0, 2).join(' / ') : '누구에게 맞지 않는지, 언제 멈춰야 하는지'));
  out.push('');
  out.push('[09:30–11:00] 정리 + CTA');
  out.push('· 3줄 요약 → "' + t.cta + '"');
  out.push('· 고지: ' + (a.mode === 'collab' || t.key === 'gonggu'
    ? '브랜드커넥트로 제품을 제공받았습니다' : t.disclaimer));
  out.push('');
  out.push('[썸네일·제목]');
  out.push('· 제목안 3개: "' + shortTitle(a) + '" / "' + t.hooks[(hash(seedOf(a)) + 1) % t.hooks.length] + '" / "' + cat.label + ', 어디까지 믿어도 될까"');
  out.push('· 썸네일: 얼굴 1/3 + 제품 1/3 + 글자 6자 이내');
  return out.join('\n');
}

function shortTitle(a) {
  const t = a.track;
  let base = a.name || a.cat.label;
  if (base.length > 14) {
    const words = base.split(/\s+/);
    let acc = '';
    for (let i = 0; i < words.length; i++) {
      const next = acc ? acc + ' ' + words[i] : words[i];
      if (next.length > 14) break;
      acc = next;
    }
    base = acc || base.slice(0, 12).trim();
  }
  if (t.key === 'wellness') return base + ', 기준부터 볼게요';
  if (t.key === 'gonggu') return base + ' 한 달 써봤습니다';
  return base + ' 요즘 우리 집 이야기';
}

function buildScript(a) {
  if (a.platform.kind === 'carousel') return carouselScript(a);
  if (a.platform.kind === 'long') return longformScript(a);
  return videoScript(a);
}

/* ── ② 기획 3안 (브랜드 협업) ─────────────────── */
function buildPlans(a) {
  const t = a.track, cat = a.cat;
  const name = a.name || '〔제품명〕';
  const price = a.parsed.price || '〔가격 — 가이드라인 확인〕';
  const period = a.parsed.period || '〔기간 — 가이드라인 확인〕';
  const out = [];
  const isSearchEngine = /(naver\.com|google\.|daum\.net|bing\.com|nate\.com)$/i.test(a.domain || '');
  out.push('[브랜드 협업 · 기획 3안]');
  out.push('브랜드: ' + (a.domain && !isSearchEngine ? a.domain : '〔브랜드명〕') + ' / 제품: ' + name + ' / 톤: ' + t.tone);
  out.push('조건: ' + price + ' · ' + period);
  out.push('');
  out.push('── A. 실사용 루틴형 (생활 장면 중심)');
  out.push('· 오프닝: ' + cat.scene);
  out.push('· 흐름: 1일차 → 3일차 → 7일차로 같은 자리에서 찍은 3컷 (얼굴보다 손·책상)');
  out.push('· 말투: "저는 이렇게 쓰고 있어요" — 경험 위주, 효능 단정 없음');
  out.push('· 강점: 광고 티가 가장 적고 저장·재시청이 붙음. 브랜드가 원하는 생활 장면 노출에 강함');
  out.push('· 리스크: 제품 특징 설명이 약해짐 → 3번째 컷 자막에 ' + cat.point + ' 한 줄로 보완');
  out.push('');
  out.push('── B. 성분·근거 설득형 (구매 망설임 해소)');
  out.push('· 오프닝: "' + name + ', 뭐가 다른지 보여드릴게요" + 라벨 클로즈업');
  out.push('· 흐름: 성분/원료 표 → 왜 이 조합인지 원리 1가지 → 사용 장면 → 주의사항');
  out.push('· 말투: ' + (t.key === 'wellness' ? '차분한 설명체, 근거의 범위를 함께' : '짧은 구어체로 끊어서, 확인한 것만'));
  out.push('· 강점: 구매 직전 망설임 해소, 재구매·리뷰 작성률에 유리');
  out.push('· 리스크: 정보 과밀 → 숫자는 화면 자막 1개씩만, ' + cat.proof);
  out.push('');
  out.push('── C. 육아·생활 공감형 (커뮤니티 반응)');
  out.push('· 오프닝: 아이와의 아침 준비 장면, "엄마들 이거 아시나요"');
  out.push('· 흐름: 하루의 수고 → 제가 줄인 방법 → 제품이 들어오는 장면 → 마지막에 정보 카드');
  out.push('· 말투: 공감 먼저, 해결은 작게. 아이 얼굴은 노출하지 않고 손·뒷모습만');
  out.push('· 강점: 댓글·공유 반응이 가장 큼, 브랜드 입장에서도 톤이 따뜻함');
  out.push('· 리스크: 제품 정보가 뒤로 밀림 → 마지막 1장(컷)에 가격·기간·구성 정리 카드 고정');
  out.push('');
  out.push('[추천]');
  if (t.key === 'gonggu') {
    out.push('· 신규 캠페인·리뷰가 적은 제품 → A로 시작해 반응 보고 B를 2편으로');
  } else if (t.key === 'wellness') {
    out.push('· 정보성 제품·성분 설명이 강한 제품 → B. 다만 치료·개선 단정 표현은 끝까지 금지');
  } else {
    out.push('· 커뮤니티 톤을 원하는 브랜드 → C. 단 제품 정보 카드를 반드시 마지막에');
  }
  out.push('· 선택 후 이어서 ③ 대본·컷 구성으로 진행합니다 (선택 없이 드래프트 금지)');
  return out.join('\n');
}

/* ── ③ 캡션·해시태그 ───────────────────────────── */
function buildCaption(a) {
  const t = a.track, cat = a.cat, p = a.parsed;
  const name = a.name || '〔제품명〕';
  const hook = hookFor(a);
  const needsAd = (a.mode === 'collab' || t.key === 'gonggu');
  const out = [];

  if (t.key === 'wellness') {
    out.push(hook + '.');
    out.push('');
    out.push('요즘 ' + cat.label + ' 이야기를 자주 꺼내는 이유는, 결론보다 순서가 중요하기 때문이에요.');
    out.push('① 지금 몸이 보내는 신호를 먼저 적어두고');
    out.push('② 왜 그런지 원리를 한 줄로 정리하고');
    out.push('③ 오늘 바로 할 수 있는 한 가지만 정합니다.');
    out.push('');
    out.push('이번 편에서 다룬 기준: ' + cat.point);
    out.push('근거: 〔논문·강의 출처 — 확인 후 기입〕');
    if (p.items.length) { out.push(''); out.push(p.items.slice(0, 2).join('\n')); }
    out.push('');
    out.push(t.cta);
    out.push('');
    out.push('※ ' + t.disclaimer);
  } else if (t.key === 'gonggu') {
    out.push(hook + '.');
    out.push('');
    out.push(name + ' 직접 써보고 정리한 후기예요. 광고 문구 말고 제가 확인한 것만 적습니다.');
    out.push('');
    out.push('1. ' + cat.scene);
    out.push('2. ' + cat.point);
    out.push('3. ' + cat.proof + ' — 이건 직접 확인한 범위까지만 말할게요.');
    out.push('');
    out.push('✔ 가격: ' + (p.price || '〔가격 — 가이드라인 확인 후 기입〕'));
    out.push('✔ 기간: ' + (p.period || '〔기간 — 가이드라인 확인 후 기입〕'));
    out.push('✔ 구성: ' + (p.items.length ? p.items.slice(0, 2).join(' / ') : '〔구성 — 가이드라인 확인〕'));
    if (p.benefits.length) out.push('✔ 혜택: ' + p.benefits.slice(0, 2).join(' / '));
    if (p.cautions.length) out.push('✔ 유의: ' + p.cautions.slice(0, 2).join(' / '));
    out.push('');
    out.push(t.cta);
    out.push('');
    out.push('※ ' + t.disclaimer);
    if (needsAd) out.push('#광고 브랜드커넥트를 통해 제품을 제공받아 작성했습니다.');
  } else {
    out.push(hook);
    out.push('');
    if (cat.id === 'generic') {
      out.push('요즘 우리 집 아침은 이래요. 정신없이 시작해서 한 번 챙기는 것도 일이더라고요.');
      out.push('그 한 번이 하루 기분을 바꾸더라고요.');
    } else {
      out.push('요즘 우리 집은 이래요. ' + cat.scene + ', 겨우 하는데');
      out.push('그 한 번이 하루 기분을 바꾸더라고요.');
    }
    out.push('');
    out.push('제가 챙긴 건 ' + (cat.id === 'generic' ? '하루 한 번, 제 기준으로 고른 것' : cat.point + ' 정도') + '예요. 거창한 건 아니고요.');
    out.push('');
    out.push('다른 집은 어떻게 하고 있는지 궁금해서 남겨 봅니다.');
    out.push(t.cta);
    out.push('');
    out.push('※ ' + t.disclaimer);
    if (needsAd) out.push('#광고 브랜드커넥트를 통해 제품을 제공받아 작성했습니다.');
  }

  out.push('');
  out.push('[해시태그]');
  out.push(buildTags(a).join(' '));
  out.push('');
  out.push('[게시 전 점검]');
  out.push(...buildChecklist(a));
  return out.join('\n');
}

function stripBullet(s) { return String(s).replace(/^[-•*·]\s*/, ''); }

function stripLabel(s) {
  return stripBullet(s)
    .replace(/^(구성|기간|가격|판매가|정가|진행가|입금가|유의|주의|혜택|배송|참고|비고|수수료|증정)\s*[:：]\s*/, '')
    .trim();
}

function buildTags(a) {
  const t = a.track, cat = a.cat;
  const base = ['#유리티지', '#youritage'];
  const catTag = { mist: ['#미스트', '#보습'], deo: ['#데오드란트', '#바디케어'], skincare: ['#스킨케어', '#홈케어'],
    gut: ['#유산균', '#장건강'], drink: ['#진저샷', '#아침루틴'], vitamin: ['#영양제', '#비타민'],
    sleep: ['#수면', '#호르몬'], food: ['#발효음식', '#집밥'], baby: ['#육아', '#아이케어'],
    generic: ['#리뷰', '#일상'] }[cat.id] || ['#리뷰'];
  const plat = { reels: ['#릴스', '#reels'], feed: ['#카드뉴스', '#인스타피드'],
    shorts: ['#쇼츠', '#shorts'], longform: ['#유튜브', '#롱폼'] }[a.platform.key] || [];
  const set = base.concat(t.tags.map((x) => '#' + x), catTag, plat);
  if (a.mode === 'collab' || t.key === 'gonggu') set.push('#공구오픈');
  const uniq = [];
  set.forEach((x) => { if (uniq.indexOf(x) === -1) uniq.push(x); });
  return uniq.slice(0, 14);
}

function buildChecklist(a) {
  const t = a.track, p = a.parsed;
  const missing = [];
  if (!p.price) missing.push('가격');
  if (!p.period) missing.push('기간');
  if (!p.items.length) missing.push('구성');
  const list = [];
  list.push('□ 대가성 표기: ' + (a.mode === 'collab' || t.key === 'gonggu'
    ? '#광고 + "제공받아 작성" 문장 첫 단락 또는 마지막 줄에'
    : '해당 없음 (자체 콘텐츠) — 협업으로 바뀌면 즉시 추가'));
  list.push('□ 의료법: "치료·완치·개선 보장·예방 효과" 같은 단정 표현 없음');
  list.push('□ 표시광고법: 1위·최초·유일·완벽 같은 근거 없는 최상급 표현 없음');
  list.push('□ 숫자: ' + ((a.mode === 'collab' || t.key === 'gonggu')
    ? (missing.length
      ? missing.join('·') + ' 항목이 가이드라인에 없어 비워 뒀습니다 → 확정 후 채우기'
      : '가격·기간·구성은 가이드라인 글자 그대로 옮겼는지 확인')
    : '확인되지 않은 수치(개월 수·효과 기간·함량)를 쓰지 않았는지 확인'));
  list.push('□ 개인 경험 구분: "저는 ~했습니다"로 주관 경험임을 드러냄');
  list.push('□ 아이 얼굴·집 주소·차량번호 등 개인정보 노출 없음');
  list.push('□ 링크: 프로필/댓글로 안내 (본문에 긴 URL 넣지 않기)');
  return list;
}

/* ── ① Claude Code 커맨드 ───────────────────────── */
function buildCommand(a) {
  const t = a.track, p = a.platform;
  const cmd = a.mode === 'collab' ? '/collab' : t.cmd;
  const out = [];
  out.push(cmd);
  out.push('');
  out.push('## 트랙');
  out.push(t.name + ' · ' + t.tone + (a.mode === 'collab' ? '  (브랜드 협업 모드 — /collab 규칙)' : ''));
  out.push('규칙 파일: .claude/commands/' + (a.mode === 'collab' ? 'collab.md' : t.cmdFile));
  out.push('');
  out.push('## 플랫폼');
  out.push(p.name + ' · ' + p.spec);
  out.push('');
  out.push('## 제품/참고 링크');
  if (a.url) {
    out.push(a.url);
    if (a.urlWords.length) out.push('→ 도메인: ' + a.domain + ' / 경로 키워드: ' + a.urlWords.slice(0, 6).join(', '));
  } else {
    out.push('(없음 — 가이드라인 글자만 사용)');
  }
  out.push('');
  out.push('## 가이드라인 · 메모');
  if (a.memo) out.push(a.memo.split(/\r?\n/).map((l) => '  ' + l).join('\n'));
  else out.push('  (없음)');
  out.push('');
  out.push('## 요청');
  const reqs = ['위 규칙 파일만 로드해서 작업한다. 다른 트랙 규칙은 섞지 않는다.'];
  if (a.mode === 'collab') {
    reqs.push('② 기획 3안(A 실사용 루틴형 / B 성분·근거 설득형 / C 육아·생활 공감형)을 먼저 제시하고 내 선택을 기다린다.');
    reqs.push('선택된 안으로 ③ 대본·컷 구성을 만든다. 내가 "이대로 진행"이라고 하기 전에는 최종 캡션을 쓰지 않는다.');
    reqs.push('④ 캡션·해시태그 + 게시 전 점검을 마지막에 붙인다.');
  } else {
    reqs.push('② 대본·컷 구성을 먼저 제시하고, 내가 승인하기 전에는 캡션·최종 드래프트를 쓰지 않는다.');
    reqs.push('승인 후 ③ 캡션·해시태그 + 게시 전 점검을 붙인다.');
  }
  reqs.push('링크를 열어 읽지 않는다. 위 도메인·경로 키워드와 가이드라인 글자만 근거로 쓴다.');
  reqs.push('확인되지 않은 숫자(가격·기간·함량·효과 수치)는 문장에 넣지 말고 〔확인 필요〕로 남긴다.');
  reqs.push('의료법·표시광고법 위험 표현은 쓰지 않는다. 대가성 표기를 빠뜨리지 않는다.');
  reqs.push('출력은 한국어, 복사해서 바로 쓰는 형태로. 각 블록 끝에 다음에 필요한 확인 사항 1줄.');
  reqs.forEach((r, i) => out.push((i + 1) + '. ' + r));
  return out.join('\n');
}

/* ── 렌더 ───────────────────────────────────────── */
function buildResultBlocks(a) {
  const blocks = [];
  blocks.push({
    id: 'cmd',
    label: '① Claude Code 전달용 커맨드',
    sub: (a.mode === 'collab' ? '/collab' : a.track.cmd) + ' · ' + a.platform.name,
    text: buildCommand(a),
    mono: true
  });
  if (a.mode === 'collab') {
    blocks.push({ id: 'plans', label: '② 기획 3안', sub: 'A 실사용 루틴형 / B 성분·근거 설득형 / C 육아·생활 공감형', text: buildPlans(a) });
    blocks.push({ id: 'script', label: '③ 대본 · 컷 구성', sub: a.platform.name + ' · ' + a.platform.len, text: buildScript(a) });
    blocks.push({ id: 'caption', label: '④ 캡션 · 해시태그', sub: '유리티지 톤 + 게시 전 점검', text: buildCaption(a) });
  } else {
    blocks.push({ id: 'script', label: '② ' + (a.platform.kind === 'carousel' ? '캐러셀 장별 구성' : '대본 · 컷 구성'), sub: a.platform.name + ' · ' + a.platform.len, text: buildScript(a) });
    blocks.push({ id: 'caption', label: '③ 캡션 · 해시태그', sub: '유리티지 톤 + 게시 전 점검', text: buildCaption(a) });
  }
  return blocks;
}

function renderResults(a) {
  const wrap = $('#resultList');
  const blocks = buildResultBlocks(a);
  wrap.innerHTML = '';
  blocks.forEach((b) => {
    const el = document.createElement('article');
    el.className = 'out';
    const head = document.createElement('div');
    head.className = 'out-head';
    const title = document.createElement('div');
    title.className = 'out-title';
    const lab = document.createElement('div');
    lab.className = 'out-label';
    lab.textContent = b.label;
    const sub = document.createElement('div');
    sub.className = 'out-sub';
    sub.textContent = b.sub;
    title.appendChild(lab);
    title.appendChild(sub);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-mini';
    btn.textContent = '복사';
    btn.addEventListener('click', () => copyText(b.text, btn));
    head.appendChild(title);
    head.appendChild(btn);
    const body = document.createElement('pre');
    body.className = 'out-body' + (b.mono ? ' mono' : '');
    body.textContent = b.text;
    el.appendChild(head);
    el.appendChild(body);
    wrap.appendChild(el);
  });

  const missing = [];
  if (!a.parsed.price) missing.push('가격');
  if (!a.parsed.period) missing.push('기간');
  $('#resultsSub').textContent = a.track.emoji + ' ' + a.track.name + ' · ' + a.platform.name +
    (missing.length ? ' · 미확인: ' + missing.join('·') : '');
  $('#results').hidden = false;
  state.lastResult = blocks.map((b) => b.label + '\n' + b.text).join('\n\n──────────\n\n');
  return blocks;
}

/* ── 복사 ───────────────────────────────────────── */
function copyText(text, btn) {
  const done = () => {
    const prev = btn.textContent;
    btn.textContent = '복사됨 ✓';
    btn.classList.add('is-done');
    setTimeout(() => { btn.textContent = prev === '복사됨 ✓' ? '복사' : prev; btn.classList.remove('is-done'); }, 1500);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => { legacyCopy(text); done(); });
  } else {
    legacyCopy(text);
    done();
  }
}
function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.top = '0';
  ta.style.left = '0';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, ta.value.length);
  try { document.execCommand('copy'); } catch (e) { /* ignore */ }
  document.body.removeChild(ta);
}

/* ── 이력 ───────────────────────────────────────── */
function fmtDate(d) {
  if (!d) return '';
  const p = String(d).split('-');
  if (p.length !== 3) return String(d);
  return p[0] + '-' + pad2(p[1]) + '-' + pad2(p[2]);
}

function renderHistory(data, usedFallback) {
  const list = $('#historyList');
  const items = (data.items || []).slice()
    .sort((x, y) => String(y.date).localeCompare(String(x.date)));
  list.innerHTML = '';
  $('#historyCount').textContent = items.length + '건';
  items.forEach((it) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'h-item';
    btn.setAttribute('aria-label', (it.title || '') + ' 불러오기');

    const d = document.createElement('div');
    d.className = 'h-date';
    d.textContent = fmtDate(it.date);

    const body = document.createElement('div');
    body.className = 'h-body';
    const t = document.createElement('div');
    t.className = 'h-title';
    t.textContent = it.title || '(제목 없음)';
    const s = document.createElement('div');
    s.className = 'h-status' + (it.statusType === 'wait' ? ' is-wait' : it.statusType === 'open' ? ' is-open' : '');
    s.textContent = it.status || '';
    body.appendChild(t);
    if (it.status) body.appendChild(s);
    if (it.note) {
      const n = document.createElement('div');
      n.className = 'h-note';
      n.textContent = it.note;
      body.appendChild(n);
    }
    const open = document.createElement('span');
    open.className = 'h-open';
    open.textContent = '불러오기 →';
    body.appendChild(open);

    btn.appendChild(d);
    btn.appendChild(body);
    btn.addEventListener('click', () => applyItem(it));
    list.appendChild(btn);
  });

  if (data.updated) {
    const asof = $('#asOf');
    if (asof) asof.textContent = fmtDate(data.updated) + ' 기준';
  }
  const note = $('#historyNote');
  note.hidden = !usedFallback;
  if (usedFallback) {
    note.textContent = 'data/history.json을 읽지 못해 페이지에 내장된 목록을 보여 주고 있어요. 저장소에서 JSON 파일을 확인해 주세요.';
  }
}

function applyItem(it) {
  setMode(it.mode === 'collab' ? 'collab' : 'content');
  setTrack(it.track || 'wellness');
  setPlatform(it.platform || 'reels');
  $('#urlInput').value = it.url || '';
  $('#memoInput').value = it.memo || '';
  $('#formMsg').textContent = '이력에서 불러왔어요. 내용 확인 후 [커맨드 · 대본 · 캡션 생성]을 눌러 주세요.';
  const card = document.getElementById('formCard');
  if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ── 상태 setter ───────────────────────────────── */
function setMode(mode) {
  state.mode = mode === 'collab' ? 'collab' : 'content';
  $$('.mode').forEach((b) => {
    const on = b.dataset.mode === state.mode;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  $('#memoInput').placeholder = state.mode === 'collab'
    ? '- 브랜드: ○○\n- 제품: ○○ (수수료 ○%, 진행가 ○원)\n- 기간·구성: ○○\n- 브랜드 요청: ○○\n- 유의: ○○'
    : '- 가격: 38,000원\n- 기간: 12/1~12/7\n- 구성: 본품 + 파우치 증정\n- 유의: 한정 수량, 무료배송';
}
function setTrack(track) {
  state.track = TRACKS[track] ? track : 'wellness';
  $$('[data-track]').forEach((b) => {
    const on = b.dataset.track === state.track;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-checked', on ? 'true' : 'false');
  });
}
function setPlatform(p) {
  state.platform = PLATFORMS[p] ? p : 'reels';
  $$('[data-platform]').forEach((b) => {
    const on = b.dataset.platform === state.platform;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-checked', on ? 'true' : 'false');
  });
}

/* ── 이벤트 ───────────────────────────────────── */
function initEvents() {
  $$('.mode').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $$('[data-track]').forEach((b) => b.addEventListener('click', () => setTrack(b.dataset.track)));
  $$('[data-platform]').forEach((b) => b.addEventListener('click', () => setPlatform(b.dataset.platform)));

  $('#genBtn').addEventListener('click', () => {
    const url = $('#urlInput').value.trim();
    const memo = $('#memoInput').value.trim();
    const msg = $('#formMsg');
    if (!url && !memo) {
      msg.textContent = '링크나 가이드라인 중 하나는 넣어 주세요. (예시 칩을 눌러도 채워집니다)';
      return;
    }
    msg.textContent = '';
    const a = analyze();
    renderResults(a);
    const res = $('#results');
    if (res.scrollIntoView) res.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('#clearBtn').addEventListener('click', () => {
    $('#urlInput').value = '';
    $('#memoInput').value = '';
    $('#formMsg').textContent = '';
    $('#results').hidden = true;
    state.lastResult = null;
    $('#urlInput').focus({ preventScroll: true });
  });

  $('#copyAllBtn').addEventListener('click', (e) => {
    if (!state.lastResult) return;
    copyText(state.lastResult, e.currentTarget);
  });

  $('#copyGuideBtn').addEventListener('click', (e) => {
    const text = [
      '유리티지 Claude Code 커맨드 (.claude/commands/)',
      '',
      '/youritage-wellness    웰니스·기능의학 (논문·근거 기반 차분한 전문가 톤)',
      '/youritage-gonggu      공구·브랜드 리뷰 (실사용 후기·성분·혜택 구어체)',
      '/youritage-community   육아·엄마 커뮤니티 (따뜻한 공감·일상 톤)',
      '/collab                브랜드 협업 (기획 3안 → 대본 → 캡션+점검)',
      '',
      '순서: 트랙 커맨드 호출 → 스토리보드 승인 → 캡션. 트랙을 바꾸면 /clear.'
    ].join('\n');
    copyText(text, e.currentTarget);
  });

  // 클로드 연결 복사
  const copyFromPre = (id, btn) => {
    const pre = document.getElementById(id);
    if (pre) copyText(pre.textContent.trim(), btn);
  };
  const ccBtn = document.getElementById('copyClaudeCodeBtn');
  if (ccBtn) ccBtn.addEventListener('click', () => copyFromPre('claudeCodeCmd', ccBtn));
  const chBtn = document.getElementById('copyClaudeChatBtn');
  if (chBtn) chBtn.addEventListener('click', () => copyFromPre('claudeChatCmd', chBtn));
  const allBtn = document.getElementById('copyClaudeAllBtn');
  if (allBtn) {
    allBtn.addEventListener('click', () => {
      const code = document.getElementById('claudeCodeCmd');
      const chat = document.getElementById('claudeChatCmd');
      const text = [
        '유리티지(@youritage) 클로드 연결',
        '',
        '1) CLAUDE.md — https://github.com/jindorii/youritage-dashboard/blob/main/CLAUDE.md',
        '2) 데이터 — https://github.com/jindorii/youritage-dashboard/blob/main/data/account-analysis.json',
        '',
        '[Claude Code]',
        code ? code.textContent.trim() : '',
        '',
        '[일반 클로드 채팅]',
        chat ? chat.textContent.trim() : '',
        '',
        '순서: 직전 콘텐츠 비교 리포트 → 기획 3안 → 대본 → 캡션 → 자가점검'
      ].join('\n');
      copyText(text, allBtn);
    });
  }

  // 예시 칩
  const exWrap = $('#exampleChips');
  EXAMPLES.forEach((ex) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = ex.chip;
    b.addEventListener('click', () => {
      setMode(ex.mode);
      setTrack(ex.track);
      setPlatform(ex.platform);
      $('#urlInput').value = ex.url || '';
      $('#memoInput').value = ex.memo || '';
      $('#formMsg').textContent = ex.hint || '';
      $('#results').hidden = true;
    });
    exWrap.appendChild(b);
  });

  // URL 힌트
  $('#urlInput').addEventListener('input', () => {
    const v = $('#urlInput').value.trim();
    const kw = urlKeywords(v);
    $('#urlHint').textContent = v && kw.domain
      ? '읽어낸 도메인: ' + kw.domain + (kw.words.length ? ' · 키워드: ' + kw.words.slice(0, 4).join(', ') : '')
      : '비워 두어도 됩니다.';
  });
}

/* ── 계정 분석 · 벤치마킹 · 직전vs이번 ───────── */
const TRACK_LABEL = { wellness: '🌿 웰니스', gonggu: '🛒 공구', community: '🤍 커뮤니티' };
const PLATFORM_LABEL = { reels: '릴스', feed: '피드', shorts: '쇼츠', longform: '롱폼' };

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null && text !== '') n.textContent = String(text);
  return n;
}
function secTitle(text) { return el('div', 'ana-sec-t', text); }

function postMetricsLine(m) {
  if (!m) return '미연결';
  const keys = ['views', 'likes', 'saves', 'shares', 'comments'];
  const names = { views: '조회', likes: '좋아요', saves: '저장', shares: '공유', comments: '댓글' };
  const parts = [];
  keys.forEach((k) => { if (m[k] !== null && m[k] !== undefined && m[k] !== '') parts.push(names[k] + ' ' + m[k]); });
  return parts.length ? parts.join(' · ') : '미연결';
}

function renderAnalysis(d) {
  const body = $('#anaBody');
  body.innerHTML = '';
  const a = (d && d.account) || null;
  if (!a) {
    body.appendChild(el('p', 'ana-note', '계정 분석 데이터가 아직 없어요. data/account-analysis.json의 account 항목을 채워 주세요.'));
    return;
  }
  if (d.updated) $('#anaAsOf').textContent = fmtDate(d.updated) + ' 기준';

  if (a.positioning_one_line) body.appendChild(el('p', 'ana-quote', '“' + a.positioning_one_line + '”'));
  if (a.positioning) body.appendChild(el('p', 'ana-pos', a.positioning));
  if (a.scale_note) body.appendChild(el('p', 'ana-note', a.scale_note));

  if (Array.isArray(a.target) && a.target.length) {
    const sec = el('div', 'ana-sec');
    sec.appendChild(secTitle('핵심 타깃'));
    const row = el('div', 'pill-row');
    a.target.forEach((t) => {
      const p = el('span', 'pill', t.label);
      if (t.note) p.title = t.note;
      row.appendChild(p);
    });
    sec.appendChild(row);
    body.appendChild(sec);
  }

  if (Array.isArray(a.axes) && a.axes.length) {
    const sec = el('div', 'ana-sec');
    sec.appendChild(secTitle('3대 콘텐츠 축'));
    const list = el('div', 'axis-list');
    a.axes.forEach((ax) => {
      const item = el('div', 'axis');
      item.appendChild(el('span', 'axis-emoji', ax.emoji || '·'));
      const main = el('div', 'axis-main');
      main.appendChild(el('div', 'axis-t', ax.label + (ax.share_note ? ' — ' + ax.share_note : '')));
      if (ax.how) main.appendChild(el('div', 'axis-how', ax.how));
      if (ax.kpi) main.appendChild(el('div', 'axis-kpi', '보는 지표: ' + ax.kpi));
      item.appendChild(main);
      list.appendChild(item);
    });
    sec.appendChild(list);
    body.appendChild(sec);
  }

  if (Array.isArray(a.strengths) && a.strengths.length) {
    const sec = el('div', 'ana-sec');
    sec.appendChild(secTitle('강점'));
    const ul = el('ul', 'tick-list');
    a.strengths.forEach((s) => ul.appendChild(el('li', '', s)));
    sec.appendChild(ul);
    body.appendChild(sec);
  }

  if (Array.isArray(a.improvements) && a.improvements.length) {
    const sec = el('div', 'ana-sec');
    sec.appendChild(secTitle('개선 포인트 → 이번 콘텐츠 규칙'));
    const list = el('div', 'fix-list');
    a.improvements.forEach((im) => {
      const box = el('div', 'fix');
      box.appendChild(el('div', 'fix-t', im.label));
      if (im.issue) box.appendChild(el('div', 'fix-i', '지금: ' + im.issue));
      if (im.fix) box.appendChild(el('div', 'fix-f', '바꿀 것: ' + im.fix));
      list.appendChild(box);
    });
    sec.appendChild(list);
    body.appendChild(sec);
  }

  const posts = Array.isArray(d.tracked_posts) ? d.tracked_posts.slice() : [];
  if (posts.length) {
    posts.sort((x, y) => String(y.date).localeCompare(String(x.date)));
    const sec = el('div', 'ana-sec');
    sec.appendChild(secTitle('트래킹된 업로드 (' + posts.length + '건)'));
    const list = el('div', 'post-list');
    posts.forEach((p) => {
      const box = el('div', 'post');
      const top = el('div', 'post-top');
      top.appendChild(el('span', 'post-date', fmtDate(p.date)));
      const badges = el('div', 'post-badges');
      if (p.track) badges.appendChild(el('span', 'pill pill--coral', TRACK_LABEL[p.track] || p.track));
      if (p.platform) badges.appendChild(el('span', 'pill', PLATFORM_LABEL[p.platform] || p.platform));
      if (p.is_gonggu && p.track !== 'gonggu') badges.appendChild(el('span', 'pill pill--amber', '공구글'));
      top.appendChild(badges);
      box.appendChild(top);
      box.appendChild(el('div', 'post-title', p.title || '(제목 없음)'));

      const hookLine = el('p', 'post-line');
      hookLine.appendChild(el('b', '', '훅 '));
      hookLine.appendChild(document.createTextNode('· ' + (p.hook || '기록 없음')));
      box.appendChild(hookLine);

      if (p.structure) {
        const l = el('p', 'post-line');
        l.appendChild(el('b', '', '구성 '));
        l.appendChild(document.createTextNode('· ' + p.structure));
        box.appendChild(l);
      }
      if (p.cta) {
        const l = el('p', 'post-line');
        l.appendChild(el('b', '', 'CTA '));
        l.appendChild(document.createTextNode('· ' + p.cta));
        box.appendChild(l);
      }
      const ml = el('p', 'post-line');
      ml.appendChild(el('b', '', '지표 '));
      ml.appendChild(document.createTextNode('· ' + postMetricsLine(p.metrics)));
      box.appendChild(ml);
      if (p.status) box.appendChild(el('p', 'post-line', '상태 · ' + p.status));
      if (p.learning) box.appendChild(el('div', 'post-learning', '남긴 것 · ' + p.learning));
      list.appendChild(box);
    });
    sec.appendChild(list);
    sec.appendChild(el('p', 'ana-note', '업로드할 때마다 도리가 이 파일에 한 건씩 추가합니다. 인스타 지표를 연결하면 조회·저장·전환도 같이 쌓입니다.'));
    body.appendChild(sec);
  }
}

function renderBenchmarks(bm) {
  const body = $('#bmBody');
  body.innerHTML = '';
  if (!bm) {
    body.appendChild(el('p', 'ana-note', '벤치마킹 데이터가 아직 없어요.'));
    return;
  }
  if (bm.updated) $('#bmAsOf').textContent = fmtDate(bm.updated) + ' 기준';
  if (bm.summary) body.appendChild(el('p', 'bm-summary', bm.summary));

  const sync = bm.sheet_sync || {};
  const syncRow = el('div', 'pill-row');
  syncRow.appendChild(el('span', 'pill ' + (sync.connected ? 'pill--green' : 'pill--amber'), sync.connected ? '구글 시트 연결됨' : '구글 시트 미연결'));
  syncRow.appendChild(el('span', 'pill', sync.connected ? '시트 원본 자동 반영' : 'data/account-analysis.json이 원본'));
  body.appendChild(syncRow);
  if (sync.note) body.appendChild(el('p', 'ana-note', sync.note));

  if (Array.isArray(bm.accounts) && bm.accounts.length) {
    const sec = el('div', 'ana-sec');
    sec.appendChild(secTitle('레퍼런스 계정 (' + bm.accounts.length + '개 · 유형만 표기)'));
    const list = el('div', 'bm-list');
    bm.accounts.forEach((b) => {
      const box = el('div', 'bm');
      const top = el('div', 'bm-top');
      const left = el('div');
      left.appendChild(el('div', 'bm-label', b.label || '레퍼런스'));
      if (b.scale) left.appendChild(el('div', 'bm-scale', b.scale));
      top.appendChild(left);
      if (b.id) top.appendChild(el('span', 'bm-id', b.id));
      box.appendChild(top);
      if (b.why) box.appendChild(el('p', 'bm-why', b.why));

      const grid = el('div', 'bm-grid');
      const rows = [];
      if (Array.isArray(b.hooks) && b.hooks.length) rows.push(['훅', b.hooks.join(' / ')]);
      if (b.format) rows.push(['포맷', b.format]);
      if (b.conversion) rows.push(['전환', b.conversion]);
      rows.forEach((pair) => {
        const r = el('div', 'bm-row');
        r.appendChild(el('span', 'bm-k', pair[0]));
        r.appendChild(el('span', 'bm-v', pair[1]));
        grid.appendChild(r);
      });
      if (grid.childNodes.length) box.appendChild(grid);

      if (b.apply) {
        const ap = el('div', 'bm-apply');
        ap.appendChild(el('b', '', '유리티지 적용'));
        ap.appendChild(document.createTextNode(b.apply));
        box.appendChild(ap);
      }
      if (b.avoid) {
        const av = el('div', 'bm-avoid');
        av.appendChild(el('b', '', '주의 '));
        av.appendChild(document.createTextNode(b.avoid));
        box.appendChild(av);
      }
      list.appendChild(box);
    });
    sec.appendChild(list);
    body.appendChild(sec);
  }

  if (Array.isArray(bm.patterns) && bm.patterns.length) {
    const sec = el('div', 'ana-sec');
    sec.appendChild(secTitle('반복되는 패턴 → 적용'));
    const list = el('div', 'pat-list');
    bm.patterns.forEach((p) => {
      const box = el('div', 'pat');
      box.appendChild(el('div', 'pat-t', p.label || '패턴'));
      if (p.observation) box.appendChild(el('div', 'pat-o', '관찰 · ' + p.observation));
      if (p.apply) box.appendChild(el('div', 'pat-a', p.apply));
      list.appendChild(box);
    });
    sec.appendChild(list);
    body.appendChild(sec);
  }

  if (bm.by_track && typeof bm.by_track === 'object') {
    const sec = el('div', 'ana-sec');
    sec.appendChild(secTitle('트랙별 적용 전략'));
    const rows = el('div', 'track-rows');
    ['wellness', 'gonggu', 'community'].forEach((k) => {
      if (!bm.by_track[k]) return;
      const r = el('div', 'track-row');
      r.appendChild(el('b', '', TRACK_LABEL[k] || k));
      r.appendChild(el('span', '', bm.by_track[k]));
      rows.appendChild(r);
    });
    sec.appendChild(rows);
    body.appendChild(sec);
  }

  if (bm.source) body.appendChild(el('p', 'ana-note', bm.source));
  if (Array.isArray(bm.to_check) && bm.to_check.length) {
    const sec = el('div', 'ana-sec');
    sec.appendChild(secTitle('다음에 할 일'));
    const ul = el('ul', 'tick-list');
    bm.to_check.forEach((t) => ul.appendChild(el('li', '', t)));
    sec.appendChild(ul);
    body.appendChild(sec);
  }
}

function renderBeforeAfter(ba) {
  const body = $('#baBody');
  body.innerHTML = '';
  if (!ba || !Array.isArray(ba.items) || !ba.items.length) {
    body.appendChild(el('p', 'ana-note', '비교 데이터가 아직 없어요.'));
    return;
  }
  if (ba.updated) $('#baAsOf').textContent = fmtDate(ba.updated) + ' 기준';

  const flow = el('div', 'ba-flow');
  const prev = el('div', 'ba-node');
  prev.appendChild(el('div', 'ba-node-t', (ba.prev && ba.prev.label) || '직전 콘텐츠'));
  prev.appendChild(el('div', 'ba-node-v', (ba.prev && ba.prev.ref) || '기록 없음'));
  if (ba.prev && ba.prev.note) prev.appendChild(el('div', 'ba-node-n', ba.prev.note));
  flow.appendChild(prev);
  flow.appendChild(el('div', 'ba-arrow', '→'));
  const next = el('div', 'ba-node is-next');
  next.appendChild(el('div', 'ba-node-t', (ba.next && ba.next.label) || '이번 콘텐츠'));
  next.appendChild(el('div', 'ba-node-v', (ba.next && ba.next.ref) || '설계 중'));
  if (ba.next && ba.next.note) next.appendChild(el('div', 'ba-node-n', ba.next.note));
  flow.appendChild(next);
  body.appendChild(flow);

  const list = el('div', 'ba-items');
  ba.items.forEach((it) => {
    const pv = Number(it.prev) || 0;
    const nx = Number(it.next) || 0;
    const diff = nx - pv;
    const box = el('div', 'ba-item');
    const top = el('div', 'ba-item-top');
    top.appendChild(el('div', 'ba-label', it.label || ''));
    top.appendChild(el('span', 'ba-delta' + (diff === 0 ? ' is-flat' : ''), (diff > 0 ? '+' : '') + diff));
    box.appendChild(top);

    const bars = el('div', 'ba-bars');
    [['직전', pv, false], ['이번', nx, true]].forEach((pair) => {
      const tag = pair[0], v = pair[1], isNext = pair[2];
      const row = el('div', 'ba-bar-row');
      row.appendChild(el('span', 'ba-tag' + (isNext ? ' is-next' : ''), tag));
      const track = el('div', 'ba-track');
      const fill = el('div', 'ba-fill' + (isNext ? ' is-next' : ''));
      fill.style.width = Math.max(6, Math.min(100, (v / 5) * 100)) + '%';
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(el('span', 'ba-num' + (isNext ? ' is-next' : ''), String(v)));
      bars.appendChild(row);
    });
    box.appendChild(bars);

    const notes = el('div', 'ba-notes');
    if (it.prev_note) {
      const n = el('div', 'ba-note');
      n.appendChild(el('b', '', '직전 · '));
      n.appendChild(document.createTextNode(it.prev_note));
      notes.appendChild(n);
    }
    if (it.next_note) {
      const n = el('div', 'ba-note');
      n.appendChild(el('b', '', '이번 · '));
      n.appendChild(document.createTextNode(it.next_note));
      notes.appendChild(n);
    }
    if (notes.childNodes.length) box.appendChild(notes);
    list.appendChild(box);
  });
  body.appendChild(list);
  if (ba.basis) body.appendChild(el('p', 'ana-note', ba.basis));
}

function loadAnalysis() {
  const fail = (label, id) => {
    const body = $('#' + id);
    if (!body) return;
    body.innerHTML = '';
    body.appendChild(el('p', 'ana-note', label + ' 데이터를 불러오지 못했어요. 저장소의 data/account-analysis.json을 확인해 주세요.'));
  };
  if (typeof fetch !== 'function') {
    fail('계정 분석', 'anaBody');
    return;
  }
  fetch('data/account-analysis.json', { cache: 'no-store' })
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then((d) => {
      renderAnalysis(d);
      renderBenchmarks(d.benchmarks);
      renderBeforeAfter(d.before_after);
    })
    .catch(() => {
      fail('계정 분석', 'anaBody');
      fail('벤치마킹', 'bmBody');
      fail('직전 vs 이번 비교', 'baBody');
    });
}

/* ── 이력 로드 ─────────────────────────────────── */
function loadHistory() {
  const done = (data, fallback) => renderHistory(data, fallback);
  if (typeof fetch !== 'function') { done(HISTORY_FALLBACK, true); return; }
  fetch('data/history.json', { cache: 'no-store' })
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then((data) => {
      if (!data || !Array.isArray(data.items) || !data.items.length) throw new Error('empty');
      done(data, false);
    })
    .catch(() => done(HISTORY_FALLBACK, true));
}

/* ── 시작 ─────────────────────────────────────── */
(function init() {
  setMode('content');
  setTrack('wellness');
  setPlatform('reels');
  initEvents();
  loadHistory();
  loadAnalysis();
  const asof = $('#asOf');
  if (asof && !asof.textContent) asof.textContent = todayKST() + ' 기준';
})();
