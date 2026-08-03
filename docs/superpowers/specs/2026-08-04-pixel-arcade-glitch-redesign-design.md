# Pixel Arcade / Glitch Redesign — Design Spec

## 목표

현재 사이트는 플랫 블랙/화이트 배경에 `ParticleNetwork` 픽셀 도트 배경(indigo-violet 네온) 하나만 장식 레이어로 두는 미니멀한 디자인이다(`CLAUDE.md` 명시). 이번 작업은 그 위에 **픽셀 아케이드 / 글리치 감성**을 컴포넌트 레벨(폰트, 버튼, 카드, Music 섹션의 오디오 플레이어 UI)까지 확장한다. `ParticleNetwork`와 색상 팔레트(violet-500 / indigo-400)는 그대로 유지하고, 그 위에 8bit 노치 프레임 · 상시 스캔라인 · 은은한 헤딩 플리커 · 픽셀 아이콘을 더한다.

Hero 배경 영상(`hero-bg.mp4`), 갤러리/프로필 사진은 이번 스코프에서 **변경하지 않는다**.

## 글로벌 메커니즘 (신규, `app/globals.css` + `app/layout.tsx`)

### 1. 8bit 노치 유틸리티 (`.pixel-notch`)

`border` 속성은 `clip-path`와 함께 쓰면 계단식 모서리에서 두께가 깨지므로 사용하지 않는다. 대신 2-레이어 스텐실 기법을 쓴다:

- 실제 요소(`.pixel-notch`): 계단식 8-point `clip-path` polygon(코너를 고정 px 단위로 깎음 — `%` 대신 px를 써야 박스 크기와 무관하게 동일한 컷이 나온다)을 적용하고, 배경은 콘텐츠 배경색(대부분 `black` 또는 `#0B0B0B`).
- `::before` 가상 요소: `position: absolute; inset: calc(-1 * var(--pixel-notch-border))`로 테두리 두께만큼 바깥으로 확장, 동일한 계단식 `clip-path`를 적용하고 보더 색(violet/indigo 또는 `white/20`, variant별로 CSS 커스텀 프로퍼티로 지정)을 채운 뒤 `z-index: -1`로 뒤에 깐다.
- 결과적으로 앞면 요소가 뒷면 색을 노치 두께만큼만 드러내는 스텐실처럼 동작 — `border`가 클립에 잘리는 문제 자체가 발생하지 않는다.
- `.pixel-btn`은 `.pixel-notch`를 확장해 패딩·배경·hover 상태(색 전환, 배경 밝기 등)를 추가한 버튼 전용 클래스.

CSS 커스텀 프로퍼티로 컷 크기(`--pixel-notch-cut`, 기본 6px)와 테두리 두께(`--pixel-notch-border`, 기본 3px)를 노출해 컴포넌트별로 필요시 오버라이드 가능하게 한다.

### 2. 상시 스캔라인 오버레이

`app/layout.tsx`의 `<body>` 최상단(또는 최하단, z-index로 항상 맨 위)에 `pointer-events-none` 고정 레이어 하나 추가. `repeating-linear-gradient`로 만든 가로줄을 아주 낮은 opacity(대략 0.03~0.05 수준, 구현 중 눈으로 보며 튜닝)로 전체 화면에 깐다. 모든 섹션 공통이므로 섹션마다 반복 렌더링할 필요 없이 레이아웃 레벨에 한 번만 추가.

### 3. 헤딩 플리커

`font-pixel`이 적용된 헤딩(Hero 이름/태그라인의 강조 단어, 각 섹션 `h2` 라벨)에 `.flicker-text` 클래스 추가. `@keyframes pixel-flicker`: 대부분의 시간은 정지 상태이고, 몇 초 주기로 아주 짧게(한 프레임 정도) RGB 겹침/밝기 스파이크가 스치는 정도로 은은하게. `@media (prefers-reduced-motion: reduce)`에서는 `animation: none`으로 완전히 끈다.

### 4. 픽셀 폰트 / 픽셀 에셋 렌더링

```css
.font-pixel {
  font-family: 'basis33', monospace;
  -webkit-font-smoothing: none;
  font-smooth: never;
}
.pixel-asset {
  image-rendering: pixelated;
}
```

`.pixel-asset`은 새로 생성하는 픽셀 아이콘 `<Image>`에 적용해 확대 렌더링 시 안티앨리어싱으로 흐려지지 않게 한다.

## 폰트 범위

`font-pixel`을 버튼/카드 라벨까지 확대한다. 본문 문장(About의 bio, 통계 설명 등 긴 텍스트)은 가독성을 위해 Inter(`font-sans`) 유지.

## 컴포넌트별 변경

| 위치 | 변경 |
|---|---|
| `Nav.tsx` | 브랜드 텍스트("SWEEP J")와 네비게이션 링크 라벨에 `font-pixel` 적용. 스크롤/모바일 메뉴 동작은 변경 없음 |
| `Hero.tsx` | "PLAY SET" 링크 → `.pixel-btn` 스타일, 라벨에 `font-pixel`. 통계 칩(`about.stats`)에 `.pixel-notch` 적용 |
| `About.tsx` | 통계 `dl` 칩에 `.pixel-notch` 적용 (Hero와 동일 시각 언어) |
| `Music.tsx` | Spotify iframe 래퍼: `.pixel-notch` 적용하되 `p-3 sm:p-4` 여백을 두고 그 안쪽에 검정 배경 유지 — Spotify 자체 임베드의 둥근 모서리와 바깥 노치 모서리가 직접 맞닿지 않도록 분리. 3개 플랫폼 카드 → `.pixel-notch` + CTA 라벨 `font-pixel`. 아이콘 3개를 신규 생성 픽셀 아이콘으로 교체(아래 자산 항목), `.pixel-asset` 클래스 적용 |
| `Gallery.tsx` | 썸네일 타일에 `.pixel-notch` 프레임 적용. 라이트박스 화살표/Close 버튼은 이번 스코프 밖(현행 유지) |
| `Tour.tsx` | 현재 `divide-y` 리스트의 각 행을 `.pixel-notch` 카드로 전환. "Tickets" 링크 → `.pixel-btn` |
| `Contact.tsx` | 변경 없음 — 보더/박스가 없는 순수 텍스트 링크라 노치 대상에서 제외 |

## 자산 생성

- `generate_image`로 `crystal-spotify.png`, `crystal-soundcloud.png`, `crystal-youtube.png` 3개를 인디고-바이올렛 네온 픽셀 아이콘 스타일로 재생성. 새 파일명(`pixel-spotify.png`, `pixel-soundcloud.png`, `pixel-youtube.png`)으로 `public/assets/icons/`에 저장하고 `Music.tsx`의 `platforms` 배열 참조를 갱신. 기존 `crystal-*.png` 3개는 삭제.
- `hero-bg.mp4`, `gallery-*.jpg`, `profile.jpg`, `crystal-divider.png`(현재 미사용 확인됨)는 변경하지 않음.

## 테스트

- 클래스명이 바뀌는 컴포넌트의 기존 co-located `*.test.tsx`(`Hero`, `About`, `Music`, `Gallery`, `Tour`, `Nav`)에서 아이콘 `src` 경로, 필요시 클래스 단언을 갱신.
- 신규 CSS(`.pixel-notch`, 스캔라인, 플리커)는 순수 CSS이므로 별도 컴포넌트 테스트 대상은 아니지만, `prefers-reduced-motion` 하에서 애니메이션이 꺼지는지는 CSS 미디어 쿼리로만 보장(기존 `usePrefersReducedMotion` JS 훅과는 별개 경로).
- `npx tsc --noEmit`, `npm test`, `npm run build`로 회귀 확인.

## 스코프 밖

- Hero 배경 영상 재생성(Higgsfield) — 이번 라운드에서는 하지 않음.
- Gallery 라이트박스 컨트롤, Contact 섹션 타이포그래피 변경.
- 새로운 컬러 팔레트 도입 — 기존 violet-500/indigo-400 유지.
