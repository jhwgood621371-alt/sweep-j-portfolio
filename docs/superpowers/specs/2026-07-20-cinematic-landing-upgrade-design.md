# Sweep J DJ 포트폴리오 사이트 — 시네마틱 랜딩 경험 업그레이드 스펙

## 1. 개요

사용자가 저장한 VEXON 레퍼런스 화면 녹화(`스크린샷/녹음 2026-07-20 000133.mp4`)를 기준으로,
[2026-07-20 VEXON 기법 이식 스펙](2026-07-20-vexon-technique-transplant-design.md)에서 명시적으로
범위 밖으로 뺐던 요소들 — 인트로 부팅 시퀀스, 헤드라인 스크램블/코멧 트랜지션, 대형 슬로건
타이포, 호버 CTA 필 — 을 포함해 레퍼런스 영상의 "퀄리티"를 전면적으로 이식한다.

**핵심 원칙: 이번엔 톤도 함께 확장.** 기존 스펙은 "기법만 이식, 톤은 유지"였다면, 이번 스펙은
사용자가 전 요소 이식을 명시적으로 요청했으므로 인트로 시퀀스처럼 이전에 배제됐던 시네마틱
연출까지 포함한다. 다만 색상 팔레트(obsidian/platinum/ice/ember)와 사이트 콘텐츠 구조(섹션
순서, DJ 포트폴리오라는 정체성)는 그대로 유지하고, 새로 필요한 마케팅 문구는 사용자가 직접
제공한 "Everyone Wants. Everyone's One." 한 줄로 한정한다.

**범위가 크므로 5단계(Phase)로 나누어 순차 구현한다.** 각 Phase는 독립적으로 완결되는 단위이며,
리스크가 낮은 것부터 높은 순으로 배치했다.

## 2. Phase 1 — 브래킷/글로우/구분선 확장 (이전 대화에서 합의됨)

**브래킷 프레임 확장**
- `About`: 통계(`dl`) 블록 전체를 하나의 패널로 감싸 `BracketFrame` 적용 (통계 항목 개별 적용 X)
- `Tour`: 각 `<li>` 행에 `group relative` + `BracketFrame` 추가, hover 시 기존 패턴대로 코너 색상
  `ember`로 전환
- `Contact`: 이메일 링크를 `border border-platinum/20 px-6 py-8` 패널로 감싸고 `BracketFrame`
  적용. 마그네틱 이동(`useMagnetic`)은 패널 내부에서 그대로 동작 — 프레임은 고정된 소켓, 텍스트만
  그 안에서 움직임

**글로우 배경 확장**
- `Contact`에 있는 `ember→platinum` 그라디언트 블러 블롭(`.animate-blob-drift`)과 동일한 레시피를
  `About`, `Music`, `Tour`에 추가
- 섹션마다 좌/우 번갈아 배치(`About`: 좌상단, `Music`: 우상단, `Tour`: 좌하단)해 스크롤 리듬 부여
- `Hero`(파티클 존재), `Gallery`(사진 그리드 위주)는 제외

**신규 크리스탈 구분선**
- `generate_image`로 기존 3개 아이콘(`crystal-spotify.png` 등)과 동일한 스타일 — 얼음빛 크리스탈 +
  앰버 림라이트, obsidian 배경 — 의 가로로 긴 얇은 샤드/라인 이미지 1종 생성
  (`public/assets/icons/crystal-divider.png`)
- 신규 컴포넌트 `components/CrystalDivider.tsx`: 해당 이미지를 중앙 정렬, `max-width` 제한된
  `<Image>`로 렌더링하는 순수 프레젠테이션 컴포넌트
- `app/page.tsx`에서 `About`↔`Music`↔`Gallery`↔`Tour` 사이(섹션 4개 경계, 3개 지점)에 삽입.
  `Hero`↔`About`, `Tour`↔`Contact` 경계는 Phase 4(슬로건 슬랩), 기존 블롭 유지 등과 겹치므로 제외

## 3. Phase 2 — 크리스탈 카드 호버 CTA 필

- `Music` 카드, `Gallery` 썸네일에 커서 위치를 따라다니는 플로팅 필 버튼 추가 (레퍼런스의
  "READ MORE ↗" / "DEPLOY ↗" 패턴)
- 구현: 각 카드에 `useMotionValue` 기반 마우스 좌표 추적 (Hero의 `handleMouseMove` 패턴과 동일한
  방식 재사용) → 필 버튼을 `motion.span`으로 커서 근처에 절대 위치, `opacity 0→1` on hover
- 텍스트: `Music` 카드 → `OPEN ↗`, `Gallery` 썸네일 → `VIEW ↗` (기존 하단 슬라이드업 캡션과 별도
  레이어로 공존)
- 스타일: `bg-ice text-obsidian` 알약형(`rounded-full`), 기존 Tour의 `Tickets` 버튼과 동일한
  `text-xs uppercase tracking-[0.2em]` 톤
- `prefers-reduced-motion` 환경: 커서 추적 대신 카드 중앙 고정 위치에 필 버튼 표시 (움직임 없이
  hover 시 opacity만 전환)
- 터치 디바이스(마우스 이벤트 없음): 필 버튼은 항상 카드 하단 중앙에 고정 표시 — 별도 미디어
  쿼리 없이 `@media (hover: hover)` CSS로 마우스 추적 로직 자체를 무력화

## 4. Phase 3 — Hero 스크램블 리빌 + 코멧 스윕

**스크램블 텍스트 리빌**
- 신규 훅 `lib/useScrambleReveal.ts`: 목표 문자열을 받아, 각 글자를 무작위 대문자/숫자 글리프로
  ~400~600ms 동안 빠르게 순환시킨 뒤 왼쪽부터 순차적으로 최종 글자에 고정. 전체 완료까지 약
  1.2~1.5s
- `Hero.tsx`의 이름 리빌(현재 blur→sharp 애니메이션)을 스크램블 효과로 교체. 블러 트랜지션은
  스크램블과 함께 유지(스크램블 진행 중 blur 0으로 수렴)해 두 효과를 합성
- `prefers-reduced-motion`: 스크램블 없이 최종 텍스트를 즉시 표시 (기존 blur reveal의
  reduced-motion 처리와 동일한 분기 재사용)

**코멧 스윕**
- 신규 컴포넌트 `components/CometSweep.tsx`: Hero 마운트 시 1회만 실행되는 대각선 파티클 스트릭
  애니메이션. `ParticleField`와 별도의 경량 canvas — 밝은 점 2~3개가 꼬리를 끌며 우상단에서
  좌하단으로 한 번 가로지르고 사라짐 (opacity fade + trail)
  - `ParticleField`를 확장하지 않고 별도 컴포넌트로 분리하는 이유: 상시 루프(ParticleField)와
    1회성 진입 연출(CometSweep)은 생명주기가 다르므로 분리하는 편이 각 컴포넌트를 단순하게 유지
- 스크램블 리빌 시작과 동시에 트리거, 이름 텍스트가 확정되는 시점과 맞춰 사라짐
- `prefers-reduced-motion`: 렌더링하지 않음

**스파클 악센트**
- Hero 이름 앞에 `✦` 글리프 추가 (`text-ember`, 레퍼런스의 헤드라인 옆 스파클 아이콘과 동일한
  용도). 정적 요소, 애니메이션 없음

## 5. Phase 4 — 대형 슬로건 슬랩 섹션

- 신규 컴포넌트 `components/SloganSlab.tsx`, `Hero`와 `About` 사이에 삽입 (`app/page.tsx`)
- 콘텐츠: `data/site-content.ts`에 `slogan: { lineOne: string; lineTwo: string }` 필드 추가
  - `lineOne: "EVERYONE WANTS."`, `lineTwo: "EVERYONE'S ONE."`
- 레이아웃: 좌측 정렬, 두 줄 스택. 1행은 `text-ice` 풀 오퍼시티, 2행은 레퍼런스처럼
  `text-platinum/40` 톤 다운 (완성/미완성 대비 연출)
- 타이포 스케일: 기존 Hero 이름(`text-5xl md:text-7xl`)보다 한 단계 더 큰
  `text-6xl md:text-8xl font-light tracking-tight` — 사이트의 기존 `font-light` + 넓은
  `tracking` 에디토리얼 톤은 유지하되 크기만 압도적으로 키움 (레퍼런스처럼 두꺼운 산세리프
  웨이트로 완전히 바꾸지는 않음 — 기존 아이덴티티와의 절충)
- 스파클 악센트(`✦`, `text-ember`) 1행 끝에 배치
- `Reveal` 컴포넌트로 스크롤 진입 시 페이드업 (기존 섹션들과 동일한 패턴)
- 배경: `bg-obsidian`, 별도 장식 없음 (Phase 1의 글로우 블롭과 시각적으로 경쟁하지 않도록 이
  섹션 자체엔 블롭 추가하지 않음)

## 6. Phase 5 — 인트로 부팅 시퀀스

- 신규 컴포넌트 `components/IntroSequence.tsx`, `app/page.tsx` 최상단(`SideNav` 이전)에 배치
- **재생 조건**: `sessionStorage.getItem('introPlayed')`가 없을 때만 렌더링. 재생 후
  `sessionStorage.setItem('introPlayed', '1')` 기록 → 같은 세션 내 재방문/새로고침 시 스킵.
  `prefers-reduced-motion: reduce`인 경우 아예 렌더링하지 않고 바로 Hero 노출
- **시퀀스 구성** (총 재생 시간 약 2.5~3s):
  1. 전체 화면 `bg-obsidian` 오버레이 (`fixed inset-0 z-50`)
  2. 좌상단 `[ SYSTEM_READY ]` 라벨 (`font-mono text-[10px] text-platinum/60`) 즉시 표시
  3. 중앙에 파티클 스피어 조립 애니메이션: 신규 경량 canvas, 파티클이 화면 각지에서 시작해
     0.8~1.5s에 걸쳐 원형으로 수렴 (easing: ease-out)
  4. 스피어 형성 완료 후 하단에 `/ SWEEP J` 워드마크 + `INITIALIZING —` 서브텍스트 페이드인
     (`font-mono`, 레퍼런스와 동일한 HUD 톤)
  5. 약 0.8s 홀드 후 전체 오버레이가 `opacity 0`으로 페이드아웃, 언마운트 → Hero 노출
- **스킵**: 오버레이 클릭 또는 `Escape` 키 입력 시 즉시 애니메이션 중단 + 언마운트 (접근성
  escape hatch, `aria-label="Skip intro"` 버튼도 우하단에 작게 배치)
- Hero의 파티클/스크램블/코멧 연출(Phase 3)과 겹치지 않도록, `IntroSequence`가 언마운트된 *이후에*
  Hero의 진입 애니메이션이 시작되도록 순서 보장 (Hero는 이미 마운트 시 1회 실행 구조라 자연히
  순서대로 이어짐 — 별도 동기화 로직 불필요)
- 레이아웃 시프트 방지: `IntroSequence`가 떠 있는 동안 `<body>` 스크롤 잠금
  (`overflow: hidden`), 언마운트 시 해제

## 7. 범위 밖 (Out of scope)

- 커스텀 커서 — 이전 스펙에서 이미 배제, 이번에도 유지
- 전체 배경/아이콘 색조를 블루 톤으로 전환 — 기존 팔레트 유지
- "(A) [ 001 / 003 ]" 형태의 카운터형 콘텐츠 슬라이드 패널 — 사이트에 대응하는 다중 슬라이드
  콘텐츠 구조가 없어 억지로 끼워 넣지 않음. 향후 별도 콘텐츠가 생기면 재검토
- 슬로건 슬랩 외 추가 마케팅 카피 신설 — 사용자가 제공한 한 줄("Everyone Wants. Everyone's
  One.")로 한정, 그 외 섹션 카피는 변경하지 않음
- 헤드라인 폰트 웨이트를 레퍼런스처럼 굵은 산세리프로 전면 교체 — 기존 `font-light` 에디토리얼
  톤 유지, 크기만 확장

## 8. 기술 영향 & 테스트

**신규 파일**
- `public/assets/icons/crystal-divider.png`
- `components/CrystalDivider.tsx`, `components/CometSweep.tsx`, `components/SloganSlab.tsx`,
  `components/IntroSequence.tsx`
- `lib/useScrambleReveal.ts`
- 각 신규 컴포넌트/훅에 대응하는 `*.test.tsx` / `*.test.ts`

**수정 파일**
- `app/page.tsx` (`IntroSequence`, `SloganSlab`, `CrystalDivider` 삽입)
- `app/globals.css` (글로우 블롭 위치 변형이 필요하면 유틸 클래스 추가)
- `components/About.tsx`, `components/Tour.tsx`, `components/Contact.tsx` (BracketFrame, 글로우
  블롭 추가)
- `components/Music.tsx`, `components/Gallery.tsx` (호버 CTA 필 추가)
- `components/Hero.tsx` (스크램블 리빌, CometSweep, 스파클 악센트)
- `data/site-content.ts` (`slogan` 필드 추가)

**테스트**
- 신규 컴포넌트: 렌더 여부, `prefers-reduced-motion` 분기, (해당 시) canvas 렌더링 최소 구조
  테스트 — 기존 `ParticleField.test.tsx`의 canvas 스텁 패턴 재사용
- `IntroSequence.test.tsx`: `sessionStorage` 플래그에 따른 렌더/스킵 분기, Escape 키·클릭 스킵,
  reduced-motion 스킵 검증
- `Hero.test.tsx`: 스크램블 리빌 관련 assertion 갱신 (최종 텍스트 노출 여부 중심, 중간 글리프
  상태는 타이밍 의존적이라 검증 범위에서 제외)
- `Music.test.tsx`, `Gallery.test.tsx`: 호버 CTA 필 텍스트(`OPEN ↗`, `VIEW ↗`) 존재 검증 추가
- `page.test.tsx`: 신규 섹션(`SloganSlab`) 렌더 여부, 섹션 순서 검증 갱신
- `npm test`, `npm run build` 통과를 각 Phase의 완료 기준으로 함

## 9. Phase 순서 및 결정 사항 요약

| Phase | 내용 | 리스크 |
|---|---|---|
| 1 | 브래킷/글로우/구분선 확장 | 낮음 — 기존 패턴 재사용 |
| 2 | 크리스탈 카드 호버 CTA 필 | 낮음~중간 — 기존 마우스 추적 패턴 재사용 |
| 3 | Hero 스크램블 리빌 + 코멧 스윕 | 중간 — 신규 애니메이션 로직, 기존 Hero 인터랙션과 합성 |
| 4 | 대형 슬로건 슬랩 섹션 | 낮음 — 신규 콘텐츠지만 구조는 단순 |
| 5 | 인트로 부팅 시퀀스 | 높음 — 전역 진입 플로우 변경, 접근성/세션 상태 관리 필요 |

| 항목 | 결정 |
|---|---|
| 적용 방향 | 레퍼런스 영상의 전 요소 이식 (사용자 명시적 승인) |
| 색상 팔레트 | 기존 obsidian/platinum/ice/ember 유지, 블루 톤 전환 없음 |
| 신규 마케팅 카피 | "Everyone Wants. Everyone's One." 한 줄만 (사용자 제공), 그 외 확장 없음 |
| 인트로 시퀀스 | 세션당 1회, reduced-motion 스킵, 클릭/Escape로 스킵 가능 |
| 카운터형 슬라이드 패널 | 범위 밖 (대응 콘텐츠 구조 없음) |
| 커스텀 커서 | 범위 밖 (기존 결정 유지) |
| 신규 이미지 자산 | 크리스탈 구분선 1종만 (`generate_image`) |
| 구현 순서 | Phase 1→2→3→4→5 (리스크 낮은 순) |
