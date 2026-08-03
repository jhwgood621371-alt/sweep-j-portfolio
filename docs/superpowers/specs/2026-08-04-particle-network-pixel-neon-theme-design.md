# ParticleNetwork 픽셀-네온 테마 전환 (Design Spec)

Date: 2026-08-04

## Background

`components/ParticleNetwork.tsx`는 About/Music/Gallery/Tour/Contact 다섯 섹션의
배경 캔버스로, 무채색(회색/흰색) 원형 점 + 매끈한 선으로 이루어진 미니멀 네트워크
효과다. 사이트는 이미 `.font-pixel`(basis33 도트매트릭스 폰트)을 섹션 라벨,
히어로 이름, 브랜드 문구 등에 써서 "픽셀" 컨셉을 표방하고 있는데, 이 배경 효과는
형태(매끈한 원)와 색(무채색) 둘 다 그 컨셉과 어긋나 붕 떠 보인다는 피드백을 받았다.

목표: ParticleNetwork을 픽셀(각진 도트) 형태 + 블루→바이올렛 네온 글로우로
바꾸고, 사이트 전체의 `red-500`/`red-400` 액센트도 같은 계열로 통일해서 배경
효과가 기존 브랜드 요소와 자연스럽게 어울리도록 한다.

## Scope

**변경 대상:**
- `components/ParticleNetwork.tsx` — 점 렌더링 방식과 색상
- `components/Contact.tsx`, `components/Hero.tsx`, `components/IntroSequence.tsx`,
  `components/Tour.tsx` — `red-500`/`red-400` 액센트 클래스 5곳
- `CLAUDE.md` — Design system 섹션의 색상/ParticleNetwork 설명 갱신

**변경하지 않는 것:**
- 파티클 개수, 움직임 물리(속도/스프링/마우스 반응), `IntersectionObserver`
  일시정지 로직, `usePrefersReducedMotion` 정적 프레임 폴백 — 전부 그대로 유지
- 연결선의 궤적 자체를 픽셀화(계단 현상)하지 않는다. 배경 레이어이므로 선까지
  각지게 만들면 전경 텍스트 가독성을 해칠 위험이 있어, 선은 매끈하게 유지하고
  색상만 바꾼다.
- Hero의 비디오 배경은 대상 아님 (기존에도 ParticleNetwork 미적용 섹션).

## ParticleNetwork 변경

**점 형태:** `ctx.arc` 원 대신 `ctx.fillRect`로 작은 정사각형을 그린다.
`Particle.radius`(0.6~1.4) 필드를 `Particle.size`(1.5~3px 정사각형 한 변)로
대체하고, `fillRect(x - size/2, y - size/2, size, size)`로 중심 정렬해서 그린다.

**색상:** 각 파티클 생성 시 `t = Math.random()`을 저장하고, indigo-500
`rgb(99,102,241)`과 violet-500 `rgb(139,92,246)` 사이를 `t`로 선형 보간해
파티클 고유 색을 만든다. 연결선은 두 끝점의 `t` 평균으로 다시 보간한 색을
`rgba(r,g,b,lineOpacity)`로 사용해서, 캔버스 전체에 자연스러운 블루→퍼플
그라데이션이 퍼지도록 한다.

**글로우:** 파티클을 그릴 때 `ctx.shadowBlur`(약 4px)와 `ctx.shadowColor`(파티클
자체 색)를 적용해 네온 느낌을 낸다. 선에는 적용하지 않는다 (60개 파티클 × 선
다수에 shadowBlur를 걸면 흐릿하게 뭉개져 보이고 렌더링 비용도 늘어남 — 점에만
적용해도 컨셉 이미지의 "빛나는 점" 인상은 충분히 재현됨).

**reduced-motion 정적 프레임:** 기존과 동일하게 `drawFrame()`을 1회만 호출하는
경로를 그대로 쓴다 — 새 색상/도형 렌더링 로직이 `drawFrame()` 내부에 있으므로
정적 프레임에도 자동으로 반영된다. 별도 분기 불필요.

## 사이트 액센트 색상 교체

`red-500`/`red-400`이 쓰인 5곳을 전부 교체:

| 파일 | 현재 | 변경 후 |
|---|---|---|
| `Contact.tsx:23` | `hover:decoration-red-500` | `hover:decoration-violet-500` |
| `Contact.tsx:31` | `hover:text-red-500` | `hover:text-violet-500` |
| `Hero.tsx:79` | `text-red-500 hover:text-red-400` | `text-violet-500 hover:text-indigo-400` |
| `IntroSequence.tsx:161` | `hover:text-red-400` | `hover:text-indigo-400` |
| `Tour.tsx:53` | `hover:border-red-500 hover:text-red-500` | `hover:border-violet-500 hover:text-violet-500` |

기본 상태는 `violet-500`, hover는 `indigo-400`로 — 그라데이션 텍스트는 밑줄/hover
트랜지션과 궁합이 안 좋고 "flat opacity/color transitions only" 원칙에도 안
맞으므로, 단색 블루-퍼플 중간 톤 하나로 통일한다. ParticleNetwork의 실제
그라데이션 효과와는 별개로, UI 요소는 이 두 단색만 사용한다.

## CLAUDE.md 갱신

Design system 섹션에서:
- `red-500`/`red-400` accent → `violet-500`/`indigo-400` accent로 문구 수정
- ParticleNetwork 설명의 "drifting white/grey dots" → 픽셀 정사각형 도트 +
  블루-바이올렛 네온 글로우로 문구 수정

## Testing

기존 `ParticleNetwork.test.tsx` / `ParticleNetwork.reduced-motion.test.tsx`는
canvas 태그·`aria-hidden`·렌더링 여부만 구조적으로 검증하고 색상/도형을 단언하지
않으므로 변경 없이 그대로 통과해야 한다 (jsdom에는 실제 canvas 2D 렌더링이 없어
색상 픽셀 단위 검증 자체가 불가능 — 새 테스트도 추가하지 않는다).

Hero/Contact/Tour/IntroSequence의 기존 테스트 중 `red-` 클래스명을 단언하는
테스트는 없음(확인 완료) — 액센트 색상 교체가 기존 테스트를 깨지 않는다.

`npx tsc --noEmit`으로 타입 확인, `npm test`로 전체 스위트 통과 확인.

## Out of scope / 후속 고려사항

- 정확한 네온 색조는 컨셉 이미지에서 육안으로 추정한 값(indigo-500/violet-500)이며,
  이미지 픽셀 자동 추출 도구가 없어 픽셀 단위로 정확히 일치시키지는 않았다.
  실제 화면에서 보고 톤 조정이 필요하면 후속 수정으로 처리한다.
- 선까지 픽셀화(각진 계단 렌더링)하는 것은 이번 스코프에서 제외했다 — 필요하면
  별도 스펙으로 진행.
