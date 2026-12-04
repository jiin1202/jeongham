import Link from "next/link";
import ProductThumb from "@/components/ProductThumb";
import FitLine from "@/components/FitLine";
import Brand from "@/components/Brand";
import NavIcon from "@/components/NavIcon";
import HeroExample, { type HeroSlide } from "@/components/HeroExample";
import { products } from "@/lib/model";
import type { Concern, SkinType } from "@/lib/model";
import { buildRoutine } from "@/lib/engine";
import { skinTypeOf, type Answers } from "@/lib/quiz";
import { iconOf, CHECK_ICON } from "@/lib/nav";

// 히어로 예시: 실제 엔진이 고른 루틴(빌드 시점 계산). 90초마다 다른 피부 예시로 바뀝니다.
const BASE = { sensitive: "sometimes", shave: "few", current: "few", steps: "basic", sunPain: "sticky" } as const;
const SAMPLES: Answers[] = [
  { ...BASE, feel: "tzone", concerns: ["trouble", "oil"], steps: "min", budget: 80000 },
  { ...BASE, feel: "tight", concerns: ["dry", "redness"], sensitive: "often", shave: "daily", sunPain: "white", budget: 80000 },
  { ...BASE, feel: "allshine", concerns: ["pore", "oil"], sensitive: "rarely", budget: 50000 },
  { ...BASE, feel: "fine", concerns: ["tone", "pore"], sensitive: "rarely", steps: "full", sunPain: "white", budget: 120000 },
  { ...BASE, feel: "tight", shine: "yes", concerns: ["trouble", "redness"], budget: 120000 },
];
const TYPE: Record<SkinType, string> = { dry: "건성", oily: "지성", combo: "복합성", normal: "중성" };
const CONCERN: Record<Concern, string> = { trouble: "트러블", pore: "모공", redness: "붉은기", dry: "건조", tone: "잡티", oil: "번들거림", aging: "주름" };
const WON: Record<number, string> = { 50000: "5만원", 80000: "8만원", 120000: "12만원" };

function slides(): HeroSlide[] {
  return SAMPLES.map((a) => {
    const r = buildRoutine(a);
    const picked = r.picks.map((x) => x.product);
    const label = `${TYPE[skinTypeOf(a)]} · ${a.concerns.map((c) => CONCERN[c]).join("·")} · ${picked.length}단계 · 예산 ${WON[a.budget ?? 0] ?? "제한 없음"} 이하`;
    return {
      label,
      total: r.total,
      list: (
        <ol className="space-y-3">
          {picked.map((p, i) => (
            <li key={p.id} className="flex items-center gap-3 rounded-2xl border border-line/80 p-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-[12px] font-bold text-white">{i + 1}</span>
              <ProductThumb p={p} size={46} priority={i === 0} />
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-bold">
                  {p.brand} {p.name}
                </span>
                <FitLine p={p} className="mt-0.5" />
              </span>
            </li>
          ))}
        </ol>
      ),
    };
  });
}

// 1분이면 정해지는 것 3가지(각 카드에 결과물을 명시)
const DECIDED = [
  {
    n: "1",
    decided: "내 피부 타입과 고민 순위",
    how: "사진 한 장과 질문 3개",
    d: "사진은 번들거림·붉은기·트러블 같은 보이는 고민 7가지를 퍼센트로 읽습니다. 피부 타입은 질문으로 확정합니다.",
    cta: "사진으로 확인하기",
    href: "/check?scan=1",
  },
  {
    n: "2",
    decided: "단계마다 쓸 제품 딱 하나",
    how: `올리브영 ${products.length}개 전성분 비교`,
    d: "세안, 보습, 선크림처럼 단계마다 하나만 고르고, 예산 안에서 총 가격까지 계산합니다. 비슷한데 더 싼 제품도 같이 보여 줍니다.",
    cta: "내 루틴 정하기",
    href: "/check",
  },
  {
    n: "3",
    decided: "4주 동안 할 일과 연락 시점",
    how: "체크, 코치, 재스캔",
    d: "며칠 빠지면 먼저 말을 걸고, 따가우면 쉬라고 알려 줍니다. 4주 뒤 다시 찍으면 무엇이 달라졌는지 비교합니다.",
    cta: "4주 루틴 보기",
    href: "/me",
  },
];

// 홈에서 사이트 전체가 한눈에 보이도록, 상단 메뉴를 묶음별로 풀어서 소개합니다.
const TOUR: { title: string; sub: string; tone: string; items: { href: string; label: string; d: string }[] }[] = [
  {
    title: "제품 찾기",
    sub: `올리브영 ${products.length}개를 내 피부 기준으로`,
    tone: "bg-tag-blue-bg text-tag-blue-fg",
    items: [
      { href: "/products", label: "전체 제품", d: "검색하고 필터로 거르면 피부 타입에 맞는 순서로 정렬됩니다." },
      { href: "/brands", label: "브랜드별", d: "좋아하는 브랜드의 제품을 한곳에 모아 봅니다." },
      { href: "/saved", label: "찜·비교", d: "마음에 든 제품을 담아 두고 성분과 가격을 나란히 비교합니다." },
    ],
  },
  {
    title: "진단·상담",
    sub: "사진, 질문, 대화로 내 피부 알아내기",
    tone: "bg-tag-violet-bg text-tag-violet-fg",
    items: [
      { href: "/check?scan=1", label: "사진·질문 진단", d: "사진 한 장과 질문 3개로 피부 타입을 알고 루틴을 받습니다." },
      { href: "/counsel", label: "고민 상담", d: "요즘 상황을 말하면 질문 몇 개 뒤 맞는 제품과 이유를 알려 줍니다." },
      { href: "/mine", label: "쓰는 제품 검사", d: "지금 쓰는 제품과 순서를 넣으면 맞는 건 남기고 바꿀 것만 알려 줍니다." },
      { href: "/scan", label: "피부 스캔 기록", d: "다시 찍어 첫 사진과 비교하면 줄어든 고민이 보입니다." },
    ],
  },
  {
    title: "배우기·관리",
    sub: "근거 있는 정보와 4주 루틴",
    tone: "bg-tag-green-bg text-tag-green-fg",
    items: [
      { href: "/guide", label: "가이드", d: "세안, 면도, 선크림처럼 근거를 밝힌 스킨케어 글 11편입니다." },
      { href: "/me", label: "내 루틴", d: "아침·저녁 체크, 피부 기록, 코치의 먼저 연락이 모이는 곳입니다." },
      { href: "/plus", label: "정함 플러스", d: "내 피부 기록장과 재구매 알림 같은 유료 기능을 준비 중입니다." },
    ],
  },
];

// 차별점 표: 항목마다 바로 이어지는 버튼
const EDGE = [
  {
    t: (
      <>
        귀찮아서 빠지면, <Brand />이 먼저 연락합니다
      </>
    ),
    d: "며칠 건너뛰면 가볍게 다시 시작하게 알려 주고, 따가우면 쉬라고 말해 줍니다. 먼저 연락은 로그인한 사용자에게만 갑니다.",
    tag: "산 뒤 관리",
    cta: "내 루틴으로 가기",
    href: "/me",
  },
  {
    t: <>광고비로 순위를 바꾸지 않습니다</>,
    d: "구매 링크에 수수료를 붙이지 않고, 비슷한데 더 싼 제품이 있으면 같이 보여 줍니다. 추천은 내 피부로만 정합니다.",
    tag: "판매처 중립",
    cta: "추천 기준 보기",
    href: "/standard",
  },
  {
    t: <>멀쩡한 건 버리지 않아도 됩니다</>,
    d: "지금 쓰는 제품 중 내 피부와 맞는 건 그대로 씁니다. 새로 다 사지 않고, 가진 제품 안에서 맞는 조합을 찾아 드립니다.",
    tag: "지금 루틴에서 출발",
    cta: "내가 쓰는 제품 검사",
    href: "/mine",
  },
  {
    t: <>남자 피부, 하루 3분 기준</>,
    d: "면도한 날 관리, 최소 단계 루틴. 20대 남자가 실제로 할 수 있는 만큼만 정합니다.",
    tag: "20대 남성 전용",
    cta: "3분 루틴 정하기",
    href: "/check",
  },
];

// 설문 → 정함의 제안
const SURVEY = [
  { v: "48%", q: "제품이 너무 많아 비교가 어렵다", a: "비교를 대신합니다. 전성분을 읽고 단계마다 하나만 정하고, 더 싼 대안까지 같이 보여 줍니다.", cta: "내 루틴 정하기", href: "/check" },
  { v: "32%", q: "내 피부 타입을 모르겠다", a: "사진 한 장과 질문 3개로 피부 타입부터 알려 줍니다. 사진이 애매하면 질문이 최종 판단입니다.", cta: "사진으로 확인하기", href: "/check?scan=1" },
  { v: "32%", q: "귀찮아서 쓰다가 그만뒀다", a: "최소 3단계 루틴으로 줄이고, 며칠 빠지면 먼저 연락합니다. 4주 동안 옆에서 챙깁니다.", cta: "4주 루틴 보기", href: "/me" },
];

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
      <path d="M3 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Home() {
  const heroSlides = slides();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-[520px] w-[520px] rounded-full bg-lemon/15 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-24 h-[420px] w-[420px] rounded-full bg-lemon/10 blur-3xl" />
        <div className="page relative grid grid-cols-[minmax(0,1fr)] gap-12 pb-16 pt-12 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pb-24">
          <div>
            <h1 className="text-[60px] font-extrabold leading-[1.08] tracking-[-0.05em] sm:text-[96px]">
              비교는 끝.
              <br />
              루틴은 <span className="text-lemon">정함.</span>
            </h1>
            <p className="mt-6 text-[22px] font-bold tracking-[-0.03em] text-white sm:text-[30px]">
              <Brand className="text-lemon" />이 정해주니까, 고민은 끝.
            </p>

            {/* 써 봐야 할 이유: 사진 한 장 → 결과 */}
            <div className="mt-7 max-w-xl rounded-[20px] border border-white/15 bg-white/[0.07] p-5 backdrop-blur-sm">
              <p className="text-[18px] font-extrabold leading-snug tracking-[-0.03em] sm:text-[21px]">
                내 피부, 사진 한 장이면 <span className="text-lemon">숫자로 나옵니다.</span>
              </p>
              <ul className="mt-3 grid gap-2 text-[15px] leading-6 text-white/85">
                <li className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-0.5 font-extrabold text-lemon">✓</span>
                  <span>번들거림·붉은기·트러블 같은 <b className="text-white">보이는 고민 7가지</b>를 퍼센트로 읽습니다</span>
                </li>
                <li className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-0.5 font-extrabold text-lemon">✓</span>
                  <span>질문 3개로 <b className="text-white">피부 타입과 예산</b>을 확정합니다</span>
                </li>
                <li className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-0.5 font-extrabold text-lemon">✓</span>
                  <span>올리브영 {products.length}개 중 <b className="text-white">단계별 제품 하나씩, 총 가격까지</b> 나옵니다</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 grid gap-3 sm:flex">
              <Link href="/check?scan=1" className="btn-primary group h-14 px-8 text-[16px]">
                사진으로 시작
                <Arrow />
              </Link>
              <Link href="/check" className="btn h-14 border-2 border-white/25 px-7 text-[16px] text-white hover:border-white">
                질문만으로 시작
              </Link>
            </div>
            <p className="mt-4 text-[12.5px] text-white/55">1분 · 로그인 없이 무료입니다. 사진은 저장하지 않고, AI가 추정하는 참고값입니다.</p>
          </div>

          <div className="float-y">
            <HeroExample slides={heroSlides} />
          </div>
        </div>
      </section>

      {/* 1분이면 무엇이 정해지는가 */}
      <section className="page py-16 sm:py-24" aria-labelledby="how-h">
        <p className="text-[14px] font-bold text-lemon-deep">HOW IT WORKS</p>
        <h2 id="how-h" className="mt-2 text-[28px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[40px]">
          1분이면 <span className="rounded-lg bg-lemon px-2">이 3가지</span>가 정해집니다
        </h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {DECIDED.map((s) => (
            <li key={s.n} className="group relative flex flex-col overflow-hidden rounded-[24px] border border-line bg-white p-6 transition-shadow hover:shadow-[0_18px_40px_-18px_rgba(28,36,48,0.3)] sm:p-7">
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-lemon" />
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-[20px] font-extrabold text-lemon">{s.n}</span>
              <p className="mt-5 text-[12.5px] font-bold text-steel">정해지는 것</p>
              <h3 className="mt-1 text-[23px] font-extrabold leading-snug tracking-[-0.04em]">{s.decided}</h3>
              <p className="mt-2 inline-flex w-fit rounded-full bg-fog px-3 py-1 text-[12.5px] font-bold text-steel">{s.how}</p>
              <p className="mt-4 flex-1 text-[15.5px] leading-7 text-steel">{s.d}</p>
              <Link href={s.href} className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-bold text-ink underline decoration-lemon decoration-[3px] underline-offset-4">
                {s.cta}
                <Arrow />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* 사이트 둘러보기: 상단 메뉴를 전부 풀어서 소개 */}
      <section className="border-y border-line bg-fog/60" aria-labelledby="tour-h">
        <div className="page py-16 sm:py-24">
          <p className="text-[14px] font-bold text-lemon-deep">WHAT&rsquo;S INSIDE</p>
          <h2 id="tour-h" className="mt-2 max-w-2xl text-[28px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[40px]">
            <Brand /> 안에는 이런 게 있습니다
          </h2>
          <p className="mt-3 max-w-xl text-[16px] leading-7 text-steel">상단 메뉴에 있는 기능을 한곳에 모았습니다. 필요한 걸 눌러 바로 써 보세요.</p>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {TOUR.map((g) => (
              <section key={g.title} className="rounded-[24px] border border-line bg-white p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className={`rounded-lg px-2.5 py-1 text-[13px] font-extrabold ${g.tone}`}>{g.title}</span>
                  <p className="text-[13px] text-steel">{g.sub}</p>
                </div>
                <ul className="mt-4 grid gap-2">
                  {g.items.map((m) => (
                    <li key={m.href}>
                      <Link href={m.href} className="group flex items-start gap-3 rounded-2xl border border-transparent p-3 transition-colors hover:border-ink hover:bg-fog/70">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-lemon">
                          <NavIcon d={iconOf(m.href === "/check?scan=1" ? "/scan" : m.href) || CHECK_ICON} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2 text-[16px] font-extrabold tracking-[-0.02em]">
                            {m.label}
                            <Arrow />
                          </span>
                          <span className="mt-0.5 block text-[13.5px] leading-6 text-steel">{m.d}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      {/* 조사 근거 → 정함의 제안 */}
      <section className="page py-16 sm:py-24" aria-labelledby="survey-h">
        <p className="text-[14px] font-bold text-lemon-deep">WHY WE BUILT IT</p>
        <h2 id="survey-h" className="mt-2 max-w-2xl text-[28px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[40px]">
          20대 남성에게 물어봤고,
          <br />
          <Brand />은 이렇게 답했습니다
        </h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {SURVEY.map((x) => (
            <article key={x.q} className="flex flex-col overflow-hidden rounded-[24px] border border-line bg-white">
              <div className="bg-fog px-6 py-6 sm:px-7">
                <p className="text-[56px] font-extrabold leading-none tabular-nums tracking-[-0.05em]">{x.v}</p>
                <p className="mt-3 text-[16px] font-bold leading-6">&ldquo;{x.q}&rdquo;</p>
              </div>
              <div className="flex flex-1 flex-col px-6 py-6 sm:px-7">
                <p className="text-[12.5px] font-extrabold text-lemon-deep">
                  <Brand />의 제안
                </p>
                <p className="mt-2 flex-1 text-[15.5px] leading-7 text-ink/85">{x.a}</p>
                <Link href={x.href} className="btn-dark group mt-5 h-12 w-full">
                  {x.cta}
                  <Arrow />
                </Link>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-6 text-[12px] leading-5 text-mist">정함 자체 설문, 2026년 11월 16일부터 11월 20일(금)까지, 20대 남성 대상 편의표본, 중간 집계 기준</p>
      </section>

      {/* 차별점 */}
      <section className="border-y border-line bg-fog/60">
        <div className="page py-16 sm:py-24">
          <h2 className="max-w-2xl text-[28px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[40px]">
            다른 곳은 &lsquo;뭘 살지&rsquo;에서 끝납니다.
            <br />
            <Brand />은 사고 나서도 곁에 있습니다.
          </h2>
          <ul className="mt-10 overflow-hidden rounded-[24px] border border-line bg-white">
            {EDGE.map((x, i) => (
              <li key={x.tag} className={`grid items-center gap-4 px-5 py-6 sm:px-8 lg:grid-cols-[56px_1fr_auto] lg:gap-8 ${i > 0 ? "border-t border-line" : ""}`}>
                <span className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-lemon text-[18px] font-extrabold lg:flex">{i + 1}</span>
                <div>
                  <span className="inline-block rounded-md bg-ink px-2 py-0.5 text-[11.5px] font-bold text-lemon">{x.tag}</span>
                  <h3 className="mt-2 text-[20px] font-extrabold leading-snug tracking-[-0.03em] sm:text-[22px]">{x.t}</h3>
                  <p className="mt-1.5 max-w-2xl text-[15.5px] leading-7 text-steel">{x.d}</p>
                </div>
                <Link href={x.href} className="btn-ghost group h-12 justify-self-start whitespace-nowrap px-5 lg:justify-self-end">
                  {x.cta}
                  <Arrow />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4주 플랜 */}
      <section className="bg-ink text-white">
        <div className="page grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="text-[14px] font-bold text-lemon">4-WEEK PLAN</p>
            <h2 className="mt-2 text-[28px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[40px]">
              루틴은 <Brand className="text-lemon" />이 정하고,
              <br />
              안 까먹게 <Brand className="text-lemon" />이 챙깁니다
            </h2>
            <p className="mt-4 max-w-md text-[16px] leading-7 text-white/70">면접·발표 같은 날짜만 넣으면 그날에 맞춰 주차별 할 일을 챙겨 드립니다. 트러블 케어는 최소 4주는 써 봐야 알 수 있어서 4주 단위로 짰습니다.</p>
            <Link href="/check" className="btn-primary group mt-8 h-14 px-8 text-[16px]">
              내 루틴 정하기
              <Arrow />
            </Link>
          </div>
          <ol className="grid gap-2.5">
            {[
              ["1주", "바르는 습관부터", "아침·저녁 체크, 첫 피부 사진"],
              ["2주", "성분에 적응하기", "센 성분은 이틀에 한 번 저녁에만"],
              ["3주", "필요하면 하나 더", "팩이나 패치를 주 1~2회"],
              ["4주", "결과 확인", "첫 주 사진과 비교"],
            ].map(([w, t, d], i) => (
              <li key={w} className="flex items-center gap-4 rounded-[16px] bg-white/[0.07] px-5 py-4" style={{ marginLeft: `${i * 10}px` }}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lemon text-[14px] font-extrabold text-ink">{w}</span>
                <span>
                  <span className="block text-[16px] font-bold">{t}</span>
                  <span className="block text-[13.5px] text-white/60">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 무료·플러스 */}
      <section className="page py-16 sm:py-20">
        <div className="relative overflow-hidden rounded-[28px] bg-lemon p-7 sm:p-10">
          <div aria-hidden="true" className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/30" />
          <div className="relative grid gap-6 sm:grid-cols-[1.4fr_1fr] sm:items-center">
            <div>
              <h2 className="text-[26px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[36px]">기본은 계속 무료입니다.</h2>
              <p className="mt-3 max-w-lg text-[16px] leading-7 text-ink/80">진단, 추천, 비교, 루틴 체크는 무료입니다. 내 피부 기록을 계속 쌓고 싶을 때만 <Brand /> 플러스를 준비하고 있습니다. 월 1,900원(예정)입니다.</p>
            </div>
            <Link href="/plus" className="btn-dark group h-14 justify-self-start px-8 text-[16px] sm:justify-self-end">
              정함 플러스 보기
              <Arrow />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="page py-16 text-center sm:py-24">
        <h2 className="text-[28px] font-extrabold leading-tight tracking-[-0.04em] sm:text-[40px]">비교는 <Brand />이 합니다. 사진 한 장만 찍으면 됩니다.</h2>
        <p className="mt-3 text-[15px] text-steel">추천 기준은 모두 공개합니다. 광고비 받고 순위를 바꾸지 않습니다.</p>
        <Link href="/check?scan=1" className="btn-dark group mt-8 h-14 px-9 text-[16px]">
          사진으로 시작
          <Arrow />
        </Link>
      </section>
    </>
  );
}
