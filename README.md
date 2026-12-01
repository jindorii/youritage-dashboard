# 유리티지(@youritage) 크리에이터 대시보드

유아니님 1인 크리에이터 브랜드 **유리티지**의 콘텐츠 제작 대시보드입니다.
정적 HTML/CSS/JS 한 벌이라 계정·서버·빌드가 없고, iPhone 사파리에서 바로 열어 쓰도록 만들었습니다.

- 주소: https://jindorii.github.io/youritage-dashboard/

## 무엇을 하는 페이지인가

트랙(말투)·플랫폼을 고르고 제품 링크와 가이드라인을 붙여넣으면, 브라우저 안에서 바로:

1. **Claude Code 전달용 커맨드** — `/youritage-wellness` · `/youritage-gonggu` · `/youritage-community` · `/collab` 에 붙여 넣을 구조화 블록
2. **기획 3안**(브랜드 협업 모드) 또는 **대본·컷 구성** — 릴스 시간별 컷, 캐러셀 장별 구성, 쇼츠·롱폼 챕터
3. **캡션·해시태그** — 유리티지 톤 + 게시 전 점검(의료법·표시광고법·대가성 표기)
4. **최근 작업 이력** — `data/history.json`에서 읽어 표시, 카드를 누르면 입력 폼으로 불러오기

> 정적 페이지라 링크를 열어 읽지 않습니다. 링크의 도메인·경로 키워드와 붙여넣은 가이드라인 글자만으로 만들고,
> 확인되지 않은 숫자(가격·기간·구성 등)는 문장에 넣지 않고 `〔확인 필요〕`로 남깁니다.

## 파일 구성

```
index.html                 화면
styles.css                 크림/코랄 카드 UI (모바일 우선)
app.js                     생성 로직 + 이력 렌더 + 복사
data/history.json          작업 이력 (이 파일만 고치면 대시보드에 반영)
.claude/commands/
  youritage-wellness.md    웰니스·기능의학 트랙 규칙
  youritage-gonggu.md      공구·브랜드 리뷰 트랙 규칙
  youritage-community.md   육아·엄마 커뮤니티 트랙 규칙
  collab.md                브랜드 협업 (기획 3안 → 대본 → 캡션)
```

## 이력 추가하는 법

`data/history.json`의 `items` 배열에 항목을 하나 더 넣고 저장(커밋)하면 됩니다.

```json
{
  "date": "2026-12-05",
  "title": "브랜드 ○○ 세럼 공구",
  "status": "가이드라인 수령 — 대본 작성 전",
  "statusType": "wait",
  "mode": "collab",
  "track": "gonggu",
  "platform": "reels",
  "url": "https://…",
  "memo": "- 가격: 29,000원\n- 기간: 12/5~12/12",
  "note": "선택 메모"
}
```

- `statusType`: `done`(초록) · `wait`(노랑) · `open`(코랄)
- `data/history.json`을 못 읽으면 페이지에 내장된 목록으로 대신 보여 줍니다.
- `updated` 값을 고치면 헤더의 기준일이 따라 갑니다.

## Claude Code에서 쓰는 법

```bash
/youritage-wellness     # 웰니스·기능의학
/youritage-gonggu       # 공구·브랜드 리뷰
/youritage-community    # 육아·엄마 커뮤니티
/collab                 # 브랜드 협업
```

1. 트랙 커맨드를 부르면 그 트랙 파일 1개만 규칙으로 로드됩니다.
2. 대본·스토리보드 승인 전에는 캡션 드래프트를 만들지 않습니다.
3. 트랙이 바뀌면 `/clear`로 세션을 비웁니다.

## 파일 수정 후 캐시

`index.html`의 `styles.css?v=20261201` · `app.js?v=20261201` 뒤 숫자를 바꾸면 아이폰 사파리·브라우저 캐시에
이전 파일이 남아 있는 문제 없이 바로 반영됩니다. (GitHub Pages가 파일을 10분 정도 캐시합니다)
