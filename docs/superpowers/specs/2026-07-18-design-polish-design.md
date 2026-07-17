# Sweep J DJ 포트폴리오 사이트 — 디자인 보강(Polish) 스펙

## 1. 개요

기존 [2026-07-17 디자인 스펙](2026-07-17-sweep-j-dj-portfolio-design.md)으로 구축되고 실제 콘텐츠/사진까지 채워진 원페이지 사이트에, **레이아웃 구조 변경 없이** 비주얼 디테일과 인터랙션/애니메이션의 완성도를 한 단계 끌어올린다. 대상 범위는 비주얼 디테일(고급스러움)과 인터랙션/애니메이션 두 가지로, 색상 모노톤 기조와 섹션 구조(중앙 정렬, `max-w-3xl`/`max-w-5xl`)는 그대로 유지한다.

## 2. 파운데이션 (공통 토큰 & 라이브러리)

**액센트 컬러 추가**
- `--color-ember: #c9915a` (웜 앰버/카퍼)를 `app/globals.css`의 `@theme`에 추가
- 배경/본문 텍스트는 기존 obsidian/platinum/ice 그대로 유지하고, ember는 **인터랙션 포인트에만** 사용: 버튼 hover 테두리, 활성 nav dot 링, 링크 밑줄 hover, 통계/구분선 hover 액센트
- 냉색 톤(platinum/ice) 기반 화면에 웜 액센트를 포인트로 넣어 대비를 만드는 것이 목적이며, 배경색 자체를 바꾸지 않음

**그레인(노이즈) 오버레이**
- 순수 CSS(인라인 SVG `feTurbulence` 기반 `background-image`, 외부 이미지 파일 없음)로 아주 옅은 필름 그레인을 전역에 얹어 평면적인 다크 배경에 질감을 부여
- `body` 또는 최상위 wrapper에 `position: fixed`, `pointer-events: none`, 낮은 opacity(~3-4%)로 적용해 성능/인터랙션에 영향 없음

**섹션 아이바디 넘버링**
- About(01), Music(02), Gallery(03), Tour(04), Contact(05) 각 섹션 헤딩 앞에 옅은 트래킹의 2자리 넘버를 붙여(`01 —`) 에디토리얼 느낌 강화. Hero에는 넘버링 없음(진입 화면)

**Motion 라이브러리 도입**
- `motion` 패키지(구 Framer Motion) 추가
- 기존 `useReveal`(`IntersectionObserver` 기반) / `useParallax`(스크롤 이벤트 기반) 커스텀 훅을 Motion의 `whileInView`와 `useScroll` + `useTransform`으로 재구현
- `Reveal` 컴포넌트의 외부 API(`delayMs`, `scale`, `className`, `children`)는 그대로 유지 — 이를 사용하는 About/Music/Gallery/Tour/Contact/Hero 컴포넌트들은 내부 호출부를 수정할 필요 없음
- 기존 `Reveal.test.tsx`, `Hero.test.tsx` 등 애니메이션 관련 테스트는 Motion 기반 렌더링 결과에 맞게 갱신

## 3. 섹션별 디테일 강화

**Hero**
- 마우스 위치 기반 미세한 스프링 패럴랙스를 이름 텍스트에 적용 (Motion `useSpring` + `useTransform`, 마우스 좌표 기반 미세 tilt/translate)
- 하단에 스크롤 유도 인디케이터 추가: 가늘게 아래로 흐르며 반복 페이드되는 세로선 + 화살표. 첫 화면에 CTA가 전혀 없던 공백을 채움
- 배경 이미지 위에 그레인 오버레이 적용(공통 그레인과 별개로 이미지 위에 한 겹 추가해 질감 강화)

**About**
- 헤딩에 `01 —` 넘버링 적용
- `stats` 각 항목에 hover 시 ember 밑줄이 왼쪽에서 오른쪽으로 그려지는 마이크로 인터랙션
- bio 문단 왼쪽에 얇은 세로 액센트 라인(platinum, 낮은 opacity) 추가

**Music**
- Spotify/SoundCloud/YouTube 버튼 3종: hover 시 테두리 색이 platinum → ember로 전환 + 아주 미세한 scale-up(1.02배 수준)
- Spotify iframe에 옅은 테두리 글로우 프레임 추가(box-shadow 기반, 이미지 자산 없음)

**Gallery**
- 썸네일 hover 시 살짝 확대(scale) + 하단에서 캡션(alt 텍스트)이 슬라이드업으로 나타남
- 라이트박스 열기/닫기/이미지 전환을 Motion `AnimatePresence`로 fade+scale 트랜지션
- 라이트박스에 좌/우 화살표 네비게이션 추가(현재는 닫기만 가능) — 키보드 좌/우 화살표 및 클릭 모두 지원, 기존 Escape 닫기 동작은 유지

**Tour**
- 리스트 행 hover 시 배경에 은은한 틴트 스윕 + Tickets 버튼 안 화살표 아이콘이 오른쪽으로 슬라이드인
- 구분선이 Reveal 시점에 왼쪽에서 오른쪽으로 그려지는 라인 드로잉 애니메이션으로 나타남
- "Coming Soon" 빈 상태는 현행 유지(디자인 변경 없음)

**Contact**
- 이메일 링크: hover 시 밑줄 색이 ember로 전환 + 마우스를 따라 살짝 끌리는 자석(magnetic) 효과(Motion spring)
- 섹션 배경에 아주 은은하게 움직이는 그라디언트 블롭(저채도 platinum/ember 혼합, `filter: blur` + 느린 루프 애니메이션) 추가로 마지막 섹션에 시각적 마무리감을 줌

**SideNav**
- dot에 마우스를 올리면 섹션 라벨 텍스트가 왼쪽으로 슬라이드인하며 나타남(현재는 라벨 없이 점만 존재)
- 활성 dot에 ember 링 + scale-up 적용(현재는 단순 색상 전환만 있음)

## 4. 범위 밖(Out of scope)

- 색상 팔레트의 근본적 변경(모노톤 기조 유지, ember는 액센트로만 추가)
- 섹션별 레이아웃 구조 재구성(About 사진+텍스트 양분할, Gallery 메이슨리 등) — 구조는 그대로 두고 디테일 레이어만 강화
- 모바일/반응형 브레이크포인트 전면 재설계 — 기존 반응형 동작을 깨지 않는 선에서만 조정
- 커스텀 커서, 로딩 스크린/페이지 전환 애니메이션

## 5. 기술 영향 & 테스트

- 신규 의존성: `motion` (dependencies에 추가)
- 수정 파일: `app/globals.css`(토큰/그레인), `components/Hero.tsx`, `components/About.tsx`, `components/Music.tsx`, `components/Gallery.tsx`, `components/Tour.tsx`, `components/Contact.tsx`, `components/SideNav.tsx`, `components/Reveal.tsx`, `lib/useParallax.ts`, `lib/useReveal.ts` (또는 Motion 도입 후 해당 훅 대체/삭제)
- 기존 Vitest 테스트(`*.test.tsx`)는 Motion 기반 렌더링에 맞게 갱신하되, 각 컴포넌트의 콘텐츠 렌더링/링크/aria 속성 검증 등 기존 커버리지는 그대로 유지
- Gallery 라이트박스 좌/우 네비게이션은 신규 동작이므로 신규 테스트 케이스 추가 필요
- `npm test`, `npm run build` 통과를 완료 기준으로 함

## 6. 결정 사항 요약

| 항목 | 결정 |
|---|---|
| 보강 범위 | 비주얼 디테일/고급스러움, 인터랙션/애니메이션 |
| 색상 방향 | 모노톤 유지 + ember 액센트 컬러 1종 추가(인터랙션 전용) |
| 레이아웃 구조 | 변경 없음(디테일 레이어만 강화) |
| 애니메이션 구현 방식 | `motion` 라이브러리 도입, 기존 Reveal/parallax 훅을 Motion 기반으로 재구현(외부 API 유지) |
| 그레인 오버레이 | 순수 CSS(SVG noise), 외부 이미지 자산 없음 |
| 섹션 넘버링 | About~Contact에 `01~05` 추가, Hero는 제외 |
| Gallery 라이트박스 | 좌/우 네비게이션 신규 추가, Motion 트랜지션 적용 |
| 모바일/반응형 | 범위 밖, 기존 동작 유지 |
| 테스트 | 기존 테스트 커버리지 유지 + Motion 렌더링 반영 갱신, 신규 라이트박스 네비 테스트 추가 |
