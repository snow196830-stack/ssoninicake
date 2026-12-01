# SSONINI CAKE — 쏘니니케이크

서울 마곡 **쏘니니케이크**의 빈티지 크리스마스 마켓 스타일 원페이지 홈페이지입니다.
버건디 그라데이션 배경에 아이보리 활자를 얹었고, 예약·상담 유입은 **네이버 플레이스**, **카카오톡 채널**, **인스타그램** 세 곳으로 연결됩니다.

- Live: https://snow196830-stack.github.io/ssoninicake/
- Instagram: https://www.instagram.com/ssonini.cake/
- Naver Place: https://map.naver.com/p/entry/place/1741679091
- KakaoTalk Channel: https://pf.kakao.com/_KPNxnb

## 구성

```
ssonini-cake/
├── index.html            # 마스트헤드 · 언어(국기) · 물방울 탭바 · 히어로 · 컬렉션 · 아카이브 · 주문 · FAQ 탭
├── css/style.css         # 버건디 그라데이션 · 리퀴드 글래스 탭바 · 필기체(Dancing Script)
├── js/photos.js          # 사진 목록 (122장) + 컬렉션 11종 선정(FEATURED)
├── js/i18n.js            # KO / EN / JA / ZH 문구
├── js/app.js             # 컬렉션 그리드 · 갤러리(필터/라이트박스) · 탭 · 아코디언 · 언어 전환 · 현재 섹션 표시
├── images/
│   ├── cake/             # 원본(웹용 1400px) 122장
│   ├── thumb/            # 갤러리용 520px 썸네일
│   ├── qr-naver.png/svg  # 네이버 플레이스 QR (화면에는 svg 사용)
│   ├── qr-kakao.png/svg  # 카카오톡 채널 QR (화면에는 svg 사용)
│   ├── qr-instagram.png/svg # 인스타그램 @ssonini.cake QR (화면에는 svg 사용)
│   ├── flag-kr.jpg       # 언어 전환 한국어 버튼용 태극기 원본 이미지(3:2, 클라이언트 제공 — 임의 편집 금지)
│   └── photos.json       # 사진 메타데이터(순서·비율·카테고리)
├── preview-desktop.png   # 데스크톱 전체 화면 캡처
└── preview-mobile.png    # 모바일 전체 화면 캡처
```

의존하는 외부 리소스는 Google Fonts(Dancing Script · Cormorant · Playfair · Noto) 하나뿐이고, 사진·QR·JS·CSS는 모두 저장소에 들어 있습니다.
채널 QR은 화면에서 SVG로 그려 어느 크기에서도 또렷하게 스캔됩니다(원본 URL은 png와 동일).

## 수정 방법

- **사진 추가/교체**: `images/cake/`, `images/thumb/`에 같은 파일명으로 넣으면 됩니다.
  새 사진을 넣을 때는 `images/photos.json`과 `js/photos.js`의 `PHOTOS` 배열에 한 줄씩 추가하세요.
  (`{ "i": 번호, "s": "파일명", "w": 가로, "h": 세로, "c": 카테고리 }`)
- **카테고리**: `christmas` · `lettering` · `flower` · `character` · `celebration` · `dessert`
- **문구 수정**: `js/i18n.js`의 `ko` / `en` / `ja` / `zh` 블록. 같은 키가 네 곳 모두 있어야 합니다.
- **언어 버튼 국기**: 영어·일본어·중국어는 `index.html`의 인라인 SVG 심볼(`#flag-gb` / `#flag-jp` / `#flag-cn`)을 씁니다.
  한국어만 `images/flag-kr.jpg` 실물 이미지를 `<img class="flag">`로 넣었으니, 그 파일은 원본 그대로 두고 교체하지 마세요.
- **FAQ 수정**: `index.html`의 `#panel-faq` 안 `.acc-item` 블록 (질문·답변 모두 `data-i18n` 키로 관리)
- **영업시간·주소**: `index.html`의 `hours.*`, `address.value` 문구와 하단 구조화 데이터(JSON-LD)

## 로컬 확인

```bash
python3 -m http.server 8000 --directory ssonini-cake
# http://localhost:8000
```

## 배포

GitHub Pages (`main` 브랜치 `/` 루트)로 바로 배포됩니다. 별도 빌드 과정은 없습니다.
