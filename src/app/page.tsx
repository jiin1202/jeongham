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
        <ol className="divide-y divide-line">
          {picked.map((p, i) => (
            <li key={p.id} className="flex items-center gap-3 py-2.5">
              <span className="w-4 shrink-0 text-[14px] font-bold tabular-nums text-mist">{i + 1}</span>
              <ProductThumb p={p} size={44} priority={i === 0} />
              <span className="min-w-0">
                <span className="block truncate text-[16px] font-bold">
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

// 1분이면 정해지는 것(실제 사용 순서대로)
const DECIDED = [
  {
    t: "내 피부 타입과 고민 순위",
    how: "사진 한 장 + 질문 3개",
    d: "사진으로 번들거림·붉은기·트러블 같은 보이는 고민 7가지를 읽고, 피부 타입은 질문으로 확정합니다.",
    cta: "사진으로 확인하기",
    href: "/check?scan=1",
  },
  {
    t: "단계마다 쓸 제품 딱 하나",
    how: `올리브영 ${products.length}개 전성분 비교`,
    d: "세안, 보습, 선크림마다 하나만 고르고 예산 안에서 총 가격까지 계산합니다. 더 싼 대안도 같이 보여 줍니다.",
    cta: "내 루틴 정하기",
    href: "/check",
  },
  {
    t: "4주 동안 할 일과 연락 시점",
    how: "체크 · 코치 · 재스캔",
    d: "며칠 빠지면 먼저 연락하고, 따가우면 쉬라고 알려 줍니다. 4주 뒤 다시 찍어 달라진 점을 비교합니다.",
    cta: "4주 루틴 보기",
    href: "/me",
  },
];

// 설문 → 정함의 답
const SURVEY = [
  { v: 48, q: "제품이 너무 많아 비교가 어렵다", a: "단계마다 하나만 정합니다" },
  { v: 32, q: "내 피부 타입을 모르겠다", a: "사진과 질문으로 알려 줍니다" },
  { v: 32, q: "귀찮아서 쓰다가 그만뒀다", a: "빠지면 먼저 연락합니다" },
];

// 차별점(포지셔닝 3가지)
const EDGE = [
  {
    k: "산 뒤 4주",
    t: "사고 나서도 곁에 있습니다",
    d: "체크, 코치, 캘린더 알림, 재스캔 비교까지. 며칠 건너뛰면 가볍게 다시 시작하게 먼저 연락합니다.",
    cta: "내 루틴으로 가기",
    href: "/me",
  },
  {
    k: "판매처 중립",
    t: "광고비로 순위를 바꾸지 않습니다",
    d: "구매 링크에 수수료를 붙이지 않고, 비슷한데 더 싼 제품이 있으면 같이 보여 줍니다.",
    cta: "추천 기준 보기",
    href: "/standard",
  },
  {
    k: "지금 루틴에서 출발",
    t: "멀쩡한 건 버리지 않아도 됩니다",
    d: "지금 쓰는 제품 중 맞는 건 그대로 두고, 바꿀 것만 알려 줍니다.",
    cta: "쓰는 제품 검사하기",
    href: "/mine",
  },
];

// 사이트 바로가기(상단 메뉴와 같은 곳)
const SHORTCUTS: { href: string; label: string; d: string }[] = [
  { href: "/products", label: "전체 제품", d: `${products.length}개, 내 피부순` },
  { href: "/brands", label: "브랜드별", d: "브랜드 모아 보기" },
  { href: "/saved", label: "찜·비교", d: "나란히 비교" },
  { href: "/counsel", label: "고민 상담", d: "상황을 말하면 답" },
  { href: "/mine", label: "쓰는 제품 검사", d: "바꿀 것만" },
  { href: "/scan", label: "피부 스캔 기록", d: "첫 사진과 비교" },
  { href: "/guide", label: "가이드", d: "근거 있는 글 11편" },
  { href: "/me", label: "내 루틴", d: "체크·기록·코치" },
];

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
      <path d="M3 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const H2 = "text-[30px] font-extrabold leading-[1.2] tracking-[-0.045em] sm:text-[44px]";

export default function Home() {
  const heroSlides = slides();

  return (
    <>
      {/* Hero */}
      <section className="bg-ink text-white">
        <div className="page grid grid-cols-[minmax(0,1fr)] gap-10 pb-14 pt-12 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:pb-24">
          <div>
            <h1 className="text-[58px] font-extrabold leading-[1.06] tracking-[-0.055em] sm:text-[96px]">
              비교는 끝.
              <br />
              루틴은 <span className="text-lemon">정함.</span>
            </h1>
            <p className="mt-6 max-w-md text-[19px] leading-[1.6] text-white/75 sm:text-[21px]">
              20대 남자 피부에 맞는 루틴을 단계마다 하나씩 정하고, 산 뒤 4주까지 챙깁니다.
            </p>

            <div className="mt-8 grid gap-3 sm:flex">
              <Link href="/check?scan=1" className="btn-primary group h-14 px-8 text-[18px]">
                사진으로 시작
                <Arrow />
              </Link>
              <Link href="/check" className="btn h-14 border border-white/30 px-7 text-[18px] text-white hover:border-white">
                질문만으로 시작
              </Link>
            </div>
            <p className="mt-4 text-[14px] leading-6 text-white/50">1분, 로그인 없이 무료입니다. 사진은 저장하지 않습니다.</p>
          </div>

          <HeroExample slides={heroSlides} />
        </div>
      </section>

      {/* 1분이면 정해지는 것 */}
      <section className="page py-16 sm:py-24" aria-labelledby="how-h">
        <h2 id="how-h" className={H2}>
          1분이면 세 가지가
          <br />
          정해집니다
        </h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {DECIDED.map((s, i) => (
            <li key={s.t} className="flex flex-col border-t-2 border-ink pt-5">
              <p className="text-[15px] font-bold tabular-nums text-steel">
                {i + 1}단계 · {s.how}
              </p>
              <h3 className="mt-2 text-[24px] font-extrabold leading-snug tracking-[-0.04em]">{s.t}</h3>
              <p className="mt-3 flex-1 text-[17px] leading-7 text-steel">{s.d}</p>
              <Link href={s.href} className="group mt-5 inline-flex w-fit items-center gap-1.5 text-[17px] font-bold text-ink underline decoration-lemon-deep decoration-[3px] underline-offset-[6px]">
                {s.cta}
                <Arrow />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* 조사 근거 */}
      <section className="bg-fog/70" aria-labelledby="survey-h">
        <div className="page py-16 sm:py-24">
          <h2 id="survey-h" className={H2}>
            20대 남성에게
            <br />
            먼저 물어봤습니다
          </h2>
          <ul className="mt-10 grid gap-3 md:grid-cols-3 md:gap-5">
            {SURVEY.map((x) => (
              <li key={x.q} className="rounded-[20px] bg-white p-6">
                <p className="text-[52px] font-extrabold leading-none tabular-nums tracking-[-0.05em]">
                  {x.v}
                  <span className="text-[28px]">%</span>
                </p>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-fog" aria-hidden="true">
                  <div className="h-full rounded-full bg-lemon-deep" style={{ width: `${x.v}%` }} />
                </div>
                <p className="mt-4 text-[17.5px] font-bold leading-snug">&ldquo;{x.q}&rdquo;</p>
                <p className="mt-2 text-[16px] text-steel">→ {x.a}</p>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[13.5px] leading-5 text-mist">정함 자체 설문, 2026년 11월 16~20일, 20대 남성 대상 편의표본, 중간 집계 기준</p>
        </div>
      </section>

      {/* 차별점 */}
      <section className="page py-16 sm:py-24" aria-labelledby="edge-h">
        <h2 id="edge-h" className={H2}>
          다른 곳은 &lsquo;뭘 살지&rsquo;에서
          <br />
          끝납니다
        </h2>
        <ul className="mt-10 divide-y divide-line border-y border-line">
          {EDGE.map((x) => (
            <li key={x.k}>
              <Link href={x.href} className="group grid gap-2 py-7 sm:grid-cols-[200px_1fr_auto] sm:items-baseline sm:gap-8">
                <span className="text-[15px] font-bold text-steel">{x.k}</span>
                <span>
                  <span className="block text-[23px] font-extrabold leading-snug tracking-[-0.035em] sm:text-[26px]">{x.t}</span>
                  <span className="mt-1.5 block max-w-2xl text-[17px] leading-7 text-steel">{x.d}</span>
                </span>
                <span className="mt-2 inline-flex items-center gap-1.5 text-[16px] font-bold sm:mt-0">
                  {x.cta}
                  <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 4주 플랜 */}
      <section className="bg-ink text-white">
        <div className="page grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <h2 className={H2}>
              루틴은 정하고,
              <br />
              4주는 <span className="text-lemon">챙깁니다</span>
            </h2>
            <p className="mt-4 max-w-md text-[17.5px] leading-7 text-white/70">트러블 케어는 최소 4주는 써 봐야 알 수 있어서 4주 단위로 짰습니다. 면접·발표 날짜를 넣으면 그날에 맞춰 할 일을 조정합니다.</p>
            <Link href="/check" className="btn-primary group mt-8 h-14 px-8 text-[18px]">
              내 루틴 정하기
              <Arrow />
            </Link>
          </div>
          <ol className="relative grid gap-6 border-l border-white/20 pl-6">
            {[
              ["1주", "바르는 습관부터", "아침·저녁 체크, 첫 피부 사진"],
              ["2주", "성분에 적응하기", "센 성분은 이틀에 한 번 저녁에만"],
              ["3주", "필요하면 하나 더", "팩이나 패치를 주 1~2회"],
              ["4주", "결과 확인", "첫 주 사진과 비교"],
            ].map(([w, t, d]) => (
              <li key={w} className="relative">
                <span aria-hidden="true" className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-lemon ring-4 ring-ink" />
                <span className="text-[14px] font-bold text-lemon">{w}</span>
                <span className="mt-0.5 block text-[19px] font-bold">{t}</span>
                <span className="block text-[15.5px] text-white/60">{d}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 바로가기 */}
      <section className="page py-16 sm:py-20" aria-labelledby="go-h">
        <h2 id="go-h" className="text-[22px] font-extrabold tracking-[-0.03em]">
          <Brand />에서 할 수 있는 것
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {SHORTCUTS.map((m) => (
            <li key={m.href}>
              <Link href={m.href} className="group flex h-full items-start gap-3 rounded-2xl border border-line p-3.5 transition-colors hover:border-ink">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fog text-ink">
                  <NavIcon d={iconOf(m.href) || CHECK_ICON} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[16px] font-bold leading-tight">{m.label}</span>
                  <span className="mt-1 block text-[13.5px] leading-snug text-steel">{m.d}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 마무리 */}
      <section className="page pb-20 sm:pb-28">
        <div className="rounded-[28px] bg-lemon px-7 py-10 sm:px-12 sm:py-14">
          <h2 className={H2}>
            비교는 <Brand />이 합니다.
            <br />
            사진 한 장이면 됩니다.
          </h2>
          <p className="mt-4 max-w-lg text-[17px] leading-7 text-ink/75">진단, 추천, 비교, 루틴 체크는 계속 무료입니다. 기록 보관 같은 <Link href="/plus" className="font-bold underline underline-offset-4">정함 플러스</Link>는 준비 중입니다.</p>
          <Link href="/check?scan=1" className="btn-dark group mt-8 h-14 px-8 text-[18px]">
            사진으로 시작
            <Arrow />
          </Link>
        </div>
      </section>
    </>
  );
}
