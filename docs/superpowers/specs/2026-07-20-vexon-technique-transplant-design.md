# Sweep J DJ 포트폴리오 사이트 — VEXON 레퍼런스 기법 이식 스펙

## 1. 개요

사용자가 제공한 레퍼런스 영상(AI SaaS 랜딩 페이지 "VEXON")에서 확인된 고급 인터랙션 기법 —
파티클/스타필드 배경, 블러→선명 텍스트 리빌, HUD 모노스페이스 라벨, 브라켓 프레임 카드,
크리스탈 느낌 3D 아이콘 — 을 Sweep J 사이트에 이식한다.

**핵심 원칙: 기법만 이식, 톤은 유지.** VEXON은 다크 사이파이/AI 스타트업 톤이지만, Sweep J는
[2026-07-18 디자인 폴리시 스펙](2026-07-18-design-polish-design.md)에서 확립한 모노톤
에디토리얼 아이덴티티(obsidian/platinum/ice + ember 포인트)를 그대로 유지한다. 레이아웃 구조
변경도 최소화하며(Music 섹션의 링크 3개 → 카드 3개 재구성 제외), 대상 범위 밖 항목은 명확히
배제한다.

## 2. 파운데이션 (공통 토큰 & 리소스)

**모노스페이스 폰트 추가**
- `next/font/google`의 IBM Plex Mono를 추가하고 `--font-mono` CSS 변수로 노출 (`app/layout.tsx`,
  `app/globals.css`)
- HUD 라벨(브라켓 넘버링, 카드 태그)에만 사용. 본문/제목의 기존 Inter 사용은 그대로 유지

**색상**
- 신규 색상 토큰 추가 없음. 파티클/크리스탈 아이콘 모두 레퍼런스의 블루 톤 대신 기존
  platinum/ice(은빛) 기반 + ember 림라이트로 재해석해 기존 팔레트 안에서 소화

**브라켓 프레임 유틸리티**
- `globals.css`에 `.bracket-frame` 유틸 클래스 추가: `::before`/`::after` 두 개의 절대 위치
  요소로 좌상단·우하단(또는 4개 코너) L자형 모서리를 그리는 순수 CSS 구현. 외부 이미지 자산 없음
- 기본 상태 `border-color: platinum/30`, hover 시 `border-color: ember`로 전환 (기존 hover 패턴과
  동일한 트랜지션 duration 사용)

## 3. HUD 브라켓 라벨 — 섹션 헤딩 넘버링 교체

- 현재 각 섹션 헤딩의 `"01 — About"` 형식 텍스트를 `[ 01 ]  About` 형식으로 교체
  - 브라켓과 숫자 부분(`[ 01 ]`)만 `font-mono` 적용, 타이틀(`About`)은 기존 sans-serif
    uppercase tracking 스타일 유지
  - 색상/크기는 기존 헤딩 스타일(`text-sm uppercase tracking-[0.3em] text-platinum`) 그대로,
    숫자 부분만 폰트 패밀리 교체
- 적용 대상: About(`01`), Music(`02`), Gallery(`03`), Tour(`04`), Contact(`05`) — 5개 섹션 모두
- Hero는 기존과 동일하게 섹션 넘버링 없음 (범위 밖 유지)
- 관련 테스트(`About.test.tsx`, `Music.test.tsx`, `Gallery.test.tsx`, `Contact.test.tsx`,
  `Tour.tsx`에 대응하는 테스트가 있다면)의 heading 텍스트 assertion을 새 포맷으로 갱신

## 4. Hero — 파티클 배경 + 블러→선명 텍스트 리빌

**파티클 배경**
- 신규 컴포넌트 `components/ParticleField.tsx`: `<canvas>` + `requestAnimationFrame` 기반 경량
  구현 (외부 라이브러리 의존성 추가 없음)
- 점 개수는 적게(약 60~100개), 낮은 opacity, 느린 랜덤 드리프트 움직임으로 은은한 존재감만 부여
- Hero 배경 사진과 그라디언트 위, 텍스트 아래(z-index)에 절대 위치로 배치. Hero 섹션에만 적용 —
  다른 섹션으로 확장하지 않음
- `prefers-reduced-motion: reduce` 감지 시 파티클 애니메이션을 정지(정적 점 배치만 표시)하거나
  컴포넌트를 렌더링하지 않음 — 기존에 도입된 matchMedia 기반 모션 선호도 감지 패턴을 재사용

**블러→선명 텍스트 리빌**
- Hero 이름(`siteContent.hero.name`, 현재 `text-5xl md:text-7xl` 헤딩)에 마운트 시 1회 실행되는
  엔트런스 애니메이션 추가: `filter: blur(12px)` + `opacity: 0` → `filter: blur(0)` + `opacity: 1`,
  Motion `animate` prop으로 구현 (약 0.9~1.1s, ease-out)
- 스크롤 연동이 아닌 페이지 진입 시 1회성 애니메이션 (레퍼런스는 스크롤 스크럽이었지만, 이번
  적용 범위는 "Hero 이름만"으로 한정하기로 결정했으므로 단순화)
- 기존 마우스 틸트(`useSpring`/`useTransform`)·패럴랙스 스크롤 페이드 로직과 공존 — 기존 동작을
  깨지 않고 블러 리빌은 별도의 initial/animate 레이어로 추가
- `prefers-reduced-motion` 환경에서는 블러 리빌을 즉시 완료 상태(blur 0, opacity 1)로 표시

## 5. Music — 크리스탈 3D 아이콘 + 브라켓 프레임 카드

- 현재 플랫 텍스트 링크 3개(Spotify/SoundCloud/YouTube, `flex flex-wrap` 행)를 3칸 그리드 카드
  레이아웃으로 재구성
- 각 카드 구성:
  - `.bracket-frame` 코너 장식 적용
  - 좌상단에 `[1]` `[2]` `[3]` 모노스페이스 넘버 태그
  - 카드 중앙에 크리스탈/유리 느낌의 추상 아이콘 이미지 (플랫폼 로고 그대로 사용하지 않고
    재생·파형·사운드 모티프를 크리스탈 스타일로 추상화한 오리지널 그래픽)
  - 하단에 플랫폼명 + 기존 CTA 텍스트("Open on Spotify" 등)
  - hover 시 기존 패턴(테두리 platinum→ember, scale 1.02) 유지하되 브라켓 코너 색상도 함께
    ember로 전환
- 아이콘 제작: `generate_image` 도구로 3종 제작해 `public/assets/icons/`에 저장
  (`crystal-spotify.png`, `crystal-soundcloud.png`, `crystal-youtube.png` 등), 배경 투명 또는
  obsidian과 자연스럽게 어울리는 다크 배경, platinum/ice 톤 + ember 림라이트 방향으로 프롬프트
  구성
- Spotify iframe 임베드는 기존 위치·스타일(글로우 프레임) 그대로 유지, 카드 그리드는 그 아래
  섹션으로 추가

## 6. Gallery — 브라켓 프레임 썸네일

- 기존 hover 시 캡션 슬라이드업 동작은 그대로 유지
- 각 썸네일에 `.bracket-frame` 코너 장식을 추가 레이어로 얹고, 좌상단에 `[1]`…`[N]` 모노스페이스
  넘버 태그 표시 (갤러리 이미지 순서 기준)
- 라이트박스 자체의 기존 동작(좌우 네비게이션, Motion 트랜지션, Escape 닫기)은 변경 없음

## 7. 범위 밖 (Out of scope)

- 인트로 로딩 시퀀스(파티클 스피어 + "SYSTEM_READY" 연출) — 명시적으로 제외
- 전체 배경/아이콘 색조를 블루·사이파이 톤으로 전환 — 기존 모노톤 팔레트 안에서 재해석
- 파티클 배경을 Hero 밖 다른 섹션·전체 배경으로 확장
- 블러→선명 텍스트 리빌을 Hero 이름 외 다른 섹션 헤딩까지 확장
- VEXON의 레이아웃(3칼 피처 그리드 신설, 카피, 브랜딩)을 그대로 복제 — Music 섹션 카드화를
  제외하면 기존 섹션 구조·순서는 유지
- 커스텀 커서, 페이지 전환 애니메이션 (2026-07-18 스펙에서 이미 범위 밖으로 결정된 항목, 이번에도
  범위 밖 유지)

## 8. 기술 영향 & 테스트

- 신규 의존성: 없음 (파티클은 순수 Canvas API, 폰트는 `next/font/google` 기존 사용 패턴 재사용)
- 신규 파일:
  - `components/ParticleField.tsx`
  - `public/assets/icons/crystal-spotify.png`, `crystal-soundcloud.png`, `crystal-youtube.png`
- 수정 파일:
  - `app/layout.tsx` (IBM Plex Mono 폰트 등록)
  - `app/globals.css` (`--font-mono` 토큰, `.bracket-frame` 유틸리티)
  - `components/Hero.tsx` (ParticleField 삽입, 블러 리빌 애니메이션)
  - `components/About.tsx`, `components/Music.tsx`, `components/Gallery.tsx`, `components/Tour.tsx`,
    `components/Contact.tsx` (헤딩 브라켓 넘버링 포맷)
  - `components/Music.tsx` (카드 그리드 재구성)
  - `components/Gallery.tsx` (썸네일 브라켓 오버레이)
- 테스트:
  - 헤딩 텍스트 assertion을 `[ 0N ]  Title` 포맷으로 갱신 (About/Music/Gallery/Tour/Contact 관련
    테스트 전체)
  - `Music.test.tsx`: 카드 그리드 구조(3개 카드, 각 카드 링크·아이콘 alt 텍스트) 검증으로 갱신
  - `Gallery.test.tsx`: 브라켓/넘버 태그 요소 존재 검증 추가 (기존 라이트박스 테스트는 변경 없음)
  - `ParticleField`는 canvas 렌더링·`prefers-reduced-motion` 분기에 대한 최소한의 구조적 테스트
    추가 (실제 캔버스 드로잉 픽셀 검증은 범위 밖)
  - `npm test`, `npm run build` 통과를 완료 기준으로 함

## 9. 결정 사항 요약

| 항목 | 결정 |
|---|---|
| 적용 방향 | 기법만 이식 (톤/색상/레이아웃 정체성은 유지) |
| HUD 라벨 | 기존 "01 —" 섹션 넘버링을 `[ 01 ]` 브라켓+모노스페이스 스타일로 교체 (5개 섹션) |
| 파티클 배경 | Hero에만 적용, Canvas 기반 경량 구현, reduced-motion 대응 |
| 블러→선명 리빌 | Hero 이름에만 적용, 마운트 시 1회 애니메이션 (스크롤 연동 아님) |
| 브라켓 프레임 카드 | Music 섹션 카드 3개 + Gallery 썸네일에 적용 |
| 크리스탈 3D 아이콘 | Music 섹션 카드 3개에 배치, `generate_image`로 제작, platinum/ice+ember 톤 |
| 인트로 로딩 시퀀스 | 제외 |
| 색상 팔레트 | 신규 토큰 없음, 기존 obsidian/platinum/ice/ember 안에서 재해석 |
| 폰트 | IBM Plex Mono 신규 추가, HUD 라벨 전용 |
| 테스트 | 헤딩/카드/갤러리 관련 기존 테스트 갱신 + ParticleField 최소 구조 테스트 추가 |
