"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ProductThumb from "@/components/ProductThumb";
import FitLine from "@/components/FitLine";
import PickButtons, { useLists } from "@/components/PickButtons";
import { useFitMarks } from "@/components/FitMark";
import { loadAnswers } from "@/lib/store";
import { GROUPS, type IngGroup } from "@/data/ingredients";
import { categoryLabel, concernLabel, keyBenefits, products, textureLabel, type Category, type Concern, type Product, type SkinType } from "@/lib/model";
import { skinTypeLabel, type Answers } from "@/lib/quiz";
import { scoreProduct } from "@/lib/engine";
import FilterGroup from "@/components/FilterGroup";
import { CONCERN_HUE, HUE, SKIN_HUE } from "@/lib/tone";

const cats: (Category | "all")[] = ["all", "cleanser", "toner", "serum", "moisturizer", "allinone", "sun", "pad", "sheet", "pack", "patch"];
const concerns = Object.keys(concernLabel) as Concern[];
const skins: SkinType[] = ["oily", "combo", "dry", "normal"];
const textures: Product["texture"][] = ["light", "mid", "rich"];
const prices = [
  { v: "u10", label: "1만 원 미만", ok: (n: number) => n < 10000 },
  { v: "10-20", label: "1~2만 원", ok: (n: number) => n >= 10000 && n < 20000 },
  { v: "20-30", label: "2~3만 원", ok: (n: number) => n >= 20000 && n < 30000 },
  { v: "30+", label: "3만 원 이상", ok: (n: number) => n >= 30000 },
];
// 들어 있었으면 하는 성분(앞쪽 25번째 안에 있을 때만 인정)
const WANT: IngGroup[] = ["niacinamide", "cica", "panthenol", "ceramide", "hyaluronic", "bha", "retinoid", "vitc", "teatree", "zinc"];
// 빼고 싶은 성분
const AVOID: IngGroup[] = ["fragrance", "allergen", "alcohol", "essentialoil", "menthol"];
const SUN = [
  { v: "mineral", label: "무기자차" },
  { v: "chemical", label: "유기자차" },
  { v: "hybrid", label: "혼합자차" },
] as const;

type View = "all" | "mine" | "good" | "bad" | "wish";
const VIEWS: { v: View; label: string; plus?: boolean }[] = [
  { v: "all", label: "전체" },
  { v: "mine", label: "나에게 추천" },
  { v: "good", label: "나와 맞는 제품", plus: true },
  { v: "bad", label: "안 맞는 제품", plus: true },
  { v: "wish", label: "찜한 제품" },
];

type Sort = "rank" | "price" | "unit" | "gentle" | "skin-oily" | "skin-dry" | "skin-combo" | "skin-normal" | "skin-sensitive";
type SkinKey = "oily" | "dry" | "combo" | "normal" | "sensitive";
// 피부 타입 추천순: 정함 추천 엔진의 점수(성분·제형·제조사 표기 기준)로 정렬합니다
const SKIN_ANSWERS: Record<SkinKey, Answers> = {
  oily: { feel: "allshine", concerns: [] },
  dry: { feel: "tight", concerns: [] },
  combo: { feel: "tzone", concerns: [] },
  normal: { feel: "fine", concerns: [] },
  sensitive: { feel: "fine", concerns: [], sensitive: "often" },
};
const SKIN_LABEL: Record<SkinKey, string> = { oily: "지성", dry: "건성", combo: "복합성", normal: "중성", sensitive: "민감" };
const SKIN_KEYS: SkinKey[] = ["oily", "dry", "combo", "normal", "sensitive"];
const sorts: { v: Sort; label: string }[] = [
  { v: "rank", label: "인기순" },
  { v: "price", label: "낮은 가격순" },
  { v: "unit", label: "용량 대비 가격순" },
  { v: "gentle", label: "순한 성분순" },
];

const priceOf = (p: Product) => p.price; // 정가 기준
const unit = (p: Product) => (priceOf(p) / Math.max(1, p.volume * p.units)) * (p.countUnit ? 1 : 10);
const hasEarly = (p: Product, g: IngGroup) => p.hits.some((h) => h.group === g && h.pos < 25);
const hasAvoid = (p: Product, g: IngGroup) => (g === "alcohol" ? p.hits.some((h) => h.group === "alcohol" && h.pos < 6) : p.groups.has(g));

const PER_PAGE = 24;
const SUN_LABEL: Record<string, string> = { mineral: "무기자차", chemical: "유기자차", hybrid: "혼합자차" };

/** 카드에 보여줄 한눈 정보: 핵심 성분 최대 3개(성분표 앞쪽 15번째 안), 순함·주의 표시 */
function glance(p: Product) {
  const ings = keyBenefits(p).filter((h) => h.pos < 15).slice(0, 3).map((h) => GROUPS[h.group].label.replace(/\(.*\)/, ""));
  const gentle = p.irritation === 0 && p.activeStrong.length === 0;
  const flags: { t: string; tone: "good" | "warn" | "plain" }[] = [];
  if (p.category === "sun" && p.sunFilter) flags.push({ t: SUN_LABEL[p.sunFilter], tone: "plain" });
  if (gentle) flags.push({ t: "순한 편", tone: "good" });
  else if (p.irritation >= 3) flags.push({ t: "자극 가능 성분", tone: "warn" });
  if (p.fragranceFree) flags.push({ t: "무향", tone: "good" });
  if (p.activeStrong.includes("retinoid")) flags.push({ t: "저녁 전용", tone: "warn" });
  else if (p.activeStrong.length) flags.push({ t: "각질 케어", tone: "warn" });
  return { ings, flags };
}

function Pager({ page, pages, go }: { page: number; pages: number; go: (n: number) => void }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 2);
  const btn = "flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-[16px] font-semibold";
  return (
    <nav aria-label="페이지" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
      <button type="button" onClick={() => go(page - 1)} disabled={page === 1} className={`${btn} bg-fog text-steel disabled:opacity-40`}>이전</button>
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - nums[i - 1] > 1 && <span className="text-mist">…</span>}
          <button type="button" onClick={() => go(n)} aria-current={n === page ? "page" : undefined} className={`${btn} ${n === page ? "bg-lemon text-ink ring-1 ring-lemon-deep" : "bg-fog text-steel hover:text-ink"}`}>{n}</button>
        </span>
      ))}
      <button type="button" onClick={() => go(page + 1)} disabled={page === pages} className={`${btn} bg-fog text-steel disabled:opacity-40`}>다음</button>
    </nav>
  );
}

function toggle<T>(arr: T[], v: T) {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

const isFunctional = (p: Product) => !!p.functional && !/해당\s*없음|해당사항\s*없음|없음/.test(p.functional);

export default function ProductsPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");
  const [con, setCon] = useState<Concern[]>([]);
  const [skin, setSkin] = useState<SkinType | null>(null);
  const [tex, setTex] = useState<Product["texture"][]>([]);
  const [price, setPrice] = useState<string[]>([]);
  const [want, setWant] = useState<IngGroup[]>([]);
  const [avoid, setAvoid] = useState<IngGroup[]>([]);
  const [sun, setSun] = useState<string[]>([]);
  const [gentle, setGentle] = useState(false);
  const [functional, setFunctional] = useState(false);
  const [men, setMen] = useState(false);
  const [sort, setSort] = useState<Sort>("rank");
  const [view, setView] = useState<View>("all");
  const [mineAns, setMineAns] = useState<Answers | null>(null);
  const { marks } = useFitMarks();
  const { wish } = useLists();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const c = sp.get("c") as Category | null;
    if (c && cats.includes(c)) setCat(c);
    const s = sp.get("skin") as SkinKey | null;
    if (s && SKIN_KEYS.includes(s)) setSort(`skin-${s}` as Sort);
    const v = sp.get("view") as View | null;
    if (v && VIEWS.some((x) => x.v === v)) setView(v);
    setMineAns(loadAnswers());
  }, []);

  // 내 진단 기준 점수(나에게 추천)
  const mineScores = useMemo(() => {
    if (!mineAns) return null;
    const m = new Map<string, number>();
    for (const p of products) m.set(p.id, scoreProduct(p, mineAns)?.score ?? -1e9);
    return m;
  }, [mineAns]);

  // 안 맞았던 제품의 주의 성분, 맞았던 제품의 핵심 성분(새 제품을 볼 때 비추·추천 근거)
  const { badGroups, goodGroups } = useMemo(() => {
    const bad = new Set<IngGroup>();
    const good = new Set<IngGroup>();
    for (const p of products) {
      const m = marks[p.id];
      if (m === "bad") p.groups.forEach((g) => GROUPS[g].kind === "caution" && bad.add(g));
      if (m === "good") keyBenefits(p).filter((h) => h.pos < 15).forEach((h) => good.add(h.group));
    }
    return { badGroups: bad, goodGroups: good };
  }, [marks]);

  const skinKey = sort.startsWith("skin-") ? (sort.slice(5) as SkinKey) : null;
  // 피부 타입 추천순 점수(고른 피부 타입일 때만 계산)
  const scores = useMemo(() => {
    if (!skinKey) return null;
    const a = SKIN_ANSWERS[skinKey];
    const m = new Map<string, number>();
    for (const p of products) m.set(p.id, scoreProduct(p, a)?.score ?? -1e9);
    return m;
  }, [skinKey]);

  const list = useMemo(() => {
    const k = q.trim().replace(/\s/g, "").toLowerCase();
    const out = products.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        (view === "all" ||
          (view === "mine" && marks[p.id] !== "bad" && (mineScores?.get(p.id) ?? -1e9) > -1e8) ||
          (view === "good" && marks[p.id] === "good") ||
          (view === "bad" && marks[p.id] === "bad") ||
          (view === "wish" && wish.includes(p.id))) &&
        con.every((c) => p.concerns.includes(c)) &&
        (!skin || p.skin.includes(skin)) &&
        (tex.length === 0 || tex.includes(p.texture)) &&
        (price.length === 0 || prices.some((r) => price.includes(r.v) && r.ok(priceOf(p)))) &&
        want.every((g) => hasEarly(p, g)) &&
        avoid.every((g) => !hasAvoid(p, g)) &&
        (sun.length === 0 || (p.category === "sun" && !!p.sunFilter && sun.includes(p.sunFilter))) &&
        (!gentle || (p.irritation === 0 && p.activeStrong.length === 0)) &&
        (!functional || isFunctional(p)) &&
        (!men || p.forMen) &&
        (!k || (p.brand + p.name + p.ingredients).replace(/\s/g, "").toLowerCase().includes(k))
    );
    const by: Record<string, (a: Product, b: Product) => number> = {
      rank: (a, b) => a.rank - b.rank,
      price: (a, b) => priceOf(a) - priceOf(b),
      unit: (a, b) => unit(a) - unit(b),
      gentle: (a, b) => a.irritation - b.irritation || a.rank - b.rank,
    };
    const useScores = view === "mine" && mineScores ? mineScores : scores;
    const f = useScores ? (a: Product, b: Product) => (useScores.get(b.id) ?? 0) - (useScores.get(a.id) ?? 0) || a.rank - b.rank : by[sort];
    return out.sort(f);
  }, [q, cat, con, skin, tex, price, want, avoid, sun, gentle, functional, men, sort, scores, view, mineScores, marks, wish]);

  // 필터·정렬이 바뀌면 첫 페이지로
  useEffect(() => setPage(1), [list]);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const go = (n: number) => {
    setPage(Math.min(pages, Math.max(1, n)));
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const active = con.length + (skin ? 1 : 0) + tex.length + price.length + want.length + avoid.length + sun.length + (gentle ? 1 : 0) + (functional ? 1 : 0) + (men ? 1 : 0);
  const chip = (on: boolean) => `rounded-full px-3 py-1.5 text-[15px] font-medium transition-colors ${on ? "bg-lemon font-bold text-ink ring-1 ring-lemon-deep" : "bg-fog text-steel hover:text-ink"}`;
  const reset = () => {
    setQ("");
    setCat("all");
    setCon([]);
    setSkin(null);
    setTex([]);
    setPrice([]);
    setWant([]);
    setAvoid([]);
    setSun([]);
    setGentle(false);
    setFunctional(false);
    setMen(false);
    setView("all");
  };

  // 지금 걸린 필터를 지울 수 있는 칩으로 모아 보여 줍니다
  const applied: { key: string; label: string; off: () => void }[] = [
    ...con.map((c) => ({ key: `c-${c}`, label: concernLabel[c], off: () => setCon(toggle(con, c)) })),
    ...(skin ? [{ key: "skin", label: `${skinTypeLabel[skin]} 표기`, off: () => setSkin(null) }] : []),
    ...tex.map((t) => ({ key: `t-${t}`, label: textureLabel[t].replace(" 제형", ""), off: () => setTex(toggle(tex, t)) })),
    ...price.map((v) => ({ key: `p-${v}`, label: prices.find((r) => r.v === v)!.label, off: () => setPrice(toggle(price, v)) })),
    ...want.map((g) => ({ key: `w-${g}`, label: `${GROUPS[g].label} 포함`, off: () => setWant(toggle(want, g)) })),
    ...avoid.map((g) => ({ key: `a-${g}`, label: `${GROUPS[g].label} 제외`, off: () => setAvoid(toggle(avoid, g)) })),
    ...sun.map((v) => ({ key: `s-${v}`, label: SUN_LABEL[v], off: () => setSun(toggle(sun, v)) })),
    ...(gentle ? [{ key: "g", label: "순한 제품만", off: () => setGentle(false) }] : []),
    ...(functional ? [{ key: "f", label: "기능성만", off: () => setFunctional(false) }] : []),
    ...(men ? [{ key: "m", label: "남성 전용만", off: () => setMen(false) }] : []),
  ];

  const filters = (
    <div className="rounded-2xl border border-line bg-white px-5">
      <FilterGroup title="제형" count={tex.length} summary={tex.map((t) => textureLabel[t].replace(" 제형", "")).join(", ")}>
        {textures.map((t) => (
          <button key={t} type="button" aria-pressed={tex.includes(t)} onClick={() => setTex(toggle(tex, t))} className={chip(tex.includes(t))}>
            {textureLabel[t].replace(" 제형", "")}
          </button>
        ))}
      </FilterGroup>
      <FilterGroup title="가격대" hint="정가 기준" count={price.length} summary={price.map((v) => prices.find((r) => r.v === v)!.label).join(", ")}>
        {prices.map((r) => (
          <button key={r.v} type="button" aria-pressed={price.includes(r.v)} onClick={() => setPrice(toggle(price, r.v))} className={chip(price.includes(r.v))}>
            {r.label}
          </button>
        ))}
      </FilterGroup>
      <FilterGroup title="피부 고민" count={con.length} summary={con.map((c) => concernLabel[c]).join(", ")}>
        {concerns.map((c) => {
          const on = con.includes(c);
          return (
            <button key={c} type="button" aria-pressed={on} onClick={() => setCon(toggle(con, c))} className={`rounded-full px-3 py-1.5 text-[15px] font-semibold transition-colors ${on ? HUE[CONCERN_HUE[c]].solid : `${HUE[CONCERN_HUE[c]].chip} opacity-80 hover:opacity-100`}`}>
              {concernLabel[c]}
            </button>
          );
        })}
      </FilterGroup>
      <FilterGroup title="제조사 표기 피부" count={skin ? 1 : 0} summary={skin ? skinTypeLabel[skin] : ""}>
        {skins.map((s) => (
          <button key={s} type="button" aria-pressed={skin === s} onClick={() => setSkin(skin === s ? null : s)} className={chip(skin === s)}>
            {skinTypeLabel[s]}
          </button>
        ))}
      </FilterGroup>
      <FilterGroup title="들어 있으면 하는 성분" hint="성분표 앞쪽(25번째 안)에 있는 제품만 보여 드립니다" count={want.length} summary={want.map((g) => GROUPS[g].label).join(", ")}>
        {WANT.map((g) => (
          <button key={g} type="button" aria-pressed={want.includes(g)} onClick={() => setWant(toggle(want, g))} className={chip(want.includes(g))}>
            {GROUPS[g].label}
          </button>
        ))}
      </FilterGroup>
      <FilterGroup title="빼고 싶은 성분" count={avoid.length} summary={avoid.map((g) => GROUPS[g].label).join(", ")}>
        {AVOID.map((g) => (
          <button key={g} type="button" aria-pressed={avoid.includes(g)} onClick={() => setAvoid(toggle(avoid, g))} className={chip(avoid.includes(g))}>
            {GROUPS[g].label}
          </button>
        ))}
      </FilterGroup>
      {(cat === "all" || cat === "sun") && (
        <FilterGroup title="자외선 차단 방식" count={sun.length} summary={sun.map((v) => SUN_LABEL[v]).join(", ")}>
          {SUN.map((s) => (
            <button key={s.v} type="button" aria-pressed={sun.includes(s.v)} onClick={() => setSun(toggle(sun, s.v))} className={chip(sun.includes(s.v))}>
              {s.label}
            </button>
          ))}
        </FilterGroup>
      )}
      <FilterGroup title="기타" count={(gentle ? 1 : 0) + (functional ? 1 : 0) + (men ? 1 : 0)} summary={[gentle && "순한 제품", functional && "기능성", men && "남성 전용"].filter(Boolean).join(", ")}>
        <button type="button" aria-pressed={gentle} onClick={() => setGentle(!gentle)} className={chip(gentle)}>자극 성분 없는 순한 제품</button>
        <button type="button" aria-pressed={functional} onClick={() => setFunctional(!functional)} className={chip(functional)}>기능성 화장품</button>
        <button type="button" aria-pressed={men} onClick={() => setMen(!men)} className={chip(men)}>남성 전용</button>
      </FilterGroup>
    </div>
  );

  return (
    <div className="page pb-10 pt-8 sm:pt-12">
      <section className="relative overflow-hidden rounded-[28px] bg-lemon px-5 py-7 sm:px-10 sm:py-10">
        <div aria-hidden="true" className="absolute -right-10 -top-12 h-52 w-52 rounded-full bg-white/35" />
        <div aria-hidden="true" className="absolute -bottom-16 right-24 hidden h-40 w-40 rounded-full bg-lemon-deep/40 sm:block" />
        <div className="relative">
          <p className="text-[15px] font-extrabold tracking-wide text-ink/70">ALL PRODUCTS</p>
          <h1 className="h1 mt-1">제품 {products.length}개, 전성분까지 확인했습니다</h1>
          <p className="mt-3 max-w-md text-[17px] leading-7 text-ink/75">브랜드, 제품명, 성분 이름으로 검색하고 내 피부에 맞는 순서로 볼 수 있습니다.</p>

          {/* 검색 */}
          <div className="relative mt-6 max-w-xl">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-steel">
              <path d="M11 4a7 7 0 105 12l4 4M11 4a7 7 0 110 14 7 7 0 010-14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <label htmlFor="pq" className="sr-only">제품 검색</label>
            <input ref={searchRef} id="pq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="브랜드, 제품명, 성분 검색" className="h-14 w-full rounded-[14px] border-2 border-ink bg-white pl-12 pr-12 text-[18px] outline-none placeholder:text-mist" />
            {q && (
              <button type="button" aria-label="검색어 지우기" onClick={() => { setQ(""); searchRef.current?.focus(); }} className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-steel hover:bg-fog">
                ✕
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 보기: 전체 / 나에게 추천 / 나와 맞는 / 안 맞는 / 찜 */}
      <div className="-mx-5 mt-5 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label="보기 방식">
        <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
          {VIEWS.map((x) => {
            const on = view === x.v;
            const n = x.v === "good" ? Object.values(marks).filter((m) => m === "good").length : x.v === "bad" ? Object.values(marks).filter((m) => m === "bad").length : x.v === "wish" ? wish.length : 0;
            return (
              <button key={x.v} type="button" aria-pressed={on} onClick={() => setView(x.v)} className={`flex shrink-0 items-center gap-1.5 rounded-xl border-2 px-4 py-2.5 text-[16.5px] font-bold transition-colors ${on ? "border-ink bg-ink text-lemon" : x.plus ? "border-lemon-deep bg-lemon/40 text-ink hover:bg-lemon" : "border-line bg-white text-ink hover:border-ink"}`}>
                {x.label}
                {n > 0 && <span className={`rounded-full px-1.5 text-[13.5px] ${on ? "bg-lemon text-ink" : "bg-ink text-white"}`}>{n}</span>}
                {x.plus && <span className={`rounded px-1 text-[12px] font-extrabold ${on ? "bg-lemon text-ink" : "bg-ink text-lemon"}`}>PLUS</span>}
              </button>
            );
          })}
        </div>
      </div>
      {view === "mine" && !mineAns && (
        <p className="mt-3 rounded-2xl border-2 border-dashed border-lemon-deep bg-lemon/20 px-4 py-4 text-[16.5px]">
          아직 진단 기록이 없습니다. 1분이면 내 피부에 맞는 순서로 정렬됩니다.{" "}
          <Link href="/check?scan=1" className="font-extrabold underline decoration-lemon-deep decoration-[3px] underline-offset-4">사진으로 진단하기</Link>
        </p>
      )}
      {(view === "good" || view === "bad") && list.length === 0 && (
        <p className="mt-3 rounded-2xl border-2 border-dashed border-line px-4 py-4 text-[16.5px] text-steel">
          아직 {view === "good" ? "맞다고" : "안 맞는다고"} 기록한 제품이 없습니다. 제품 상세 페이지에서 &lsquo;나와 맞아요 / 안 맞아요&rsquo;를 눌러 두면 여기에 모입니다. 이 기록은 이 기기에만 저장됩니다.
        </p>
      )}

      {/* 종류 */}
      <div className="-mx-5 mt-4 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label="제품 종류">
        <div className="flex w-max gap-1.5 sm:w-auto sm:flex-wrap">
          {cats.map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`shrink-0 rounded-full px-4 py-2 text-[16px] font-semibold transition-colors ${cat === c ? "bg-lemon text-ink ring-1 ring-lemon-deep" : "bg-fog text-steel hover:text-ink"}`}>
              {c === "all" ? "전체" : categoryLabel[c]}
            </button>
          ))}
        </div>
      </div>

      {/* 피부 타입 추천 */}
      <div className="mt-5 rounded-2xl border border-lemon-deep/50 bg-lemon/15 px-4 py-3.5 sm:px-5">
        <p className="text-[15px] font-bold">내 피부 타입으로 보기</p>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="피부 타입 추천순">
          {SKIN_KEYS.map((k) => {
            const on = skinKey === k;
            return (
              <button key={k} type="button" aria-pressed={on} onClick={() => setSort(on ? "rank" : (`skin-${k}` as Sort))} className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[15px] font-semibold transition-colors ${on ? HUE[SKIN_HUE[k]].solid : "bg-white text-ink ring-1 ring-line hover:ring-ink"}`}>
                {!on && <span className={`h-2 w-2 rounded-full ${HUE[SKIN_HUE[k]].dot}`} aria-hidden="true" />}
                {SKIN_LABEL[k]} 추천순
              </button>
            );
          })}
        </div>
        {skinKey && <p className="mt-2 text-[14px] text-steel">{SKIN_LABEL[skinKey]} 피부에 맞는 순서입니다. 성분, 제형, 제조사 표기를 기준으로 계산한 참고값입니다.</p>}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr] lg:gap-8">
        <aside aria-label="필터">
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between rounded-[14px] border-2 border-line px-4 py-3 text-[16.5px] font-bold lg:hidden">
            <span>필터{active > 0 ? ` · ${active}개 적용` : ""}</span>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`}>
              <path d="M2.5 4.5l3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className={`mt-3 lg:mt-0 ${open ? "block" : "hidden"} lg:block`}>
            {filters}
            {active > 0 && (
              <button type="button" onClick={reset} className="mt-3 text-[15px] font-semibold underline underline-offset-4">
                필터 모두 지우기
              </button>
            )}
          </div>
        </aside>

        <section>
          <div ref={topRef} className="flex scroll-mt-24 flex-wrap items-center justify-between gap-3">
            <p className="text-[16px] text-steel" aria-live="polite">
              <b className="text-ink">{list.length}</b>개{pages > 1 && ` 중 ${(page - 1) * PER_PAGE + 1}~${Math.min(page * PER_PAGE, list.length)}`}
            </p>
            <label className="flex items-center gap-2 text-[16px]">
              <span className="text-steel">정렬</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-10 rounded-xl border border-line bg-white px-3 font-semibold">
                <optgroup label="기본">
                  {sorts.map((x) => <option key={x.v} value={x.v}>{x.label}</option>)}
                </optgroup>
                <optgroup label="피부 타입 추천순">
                  {SKIN_KEYS.map((k) => <option key={k} value={`skin-${k}`}>{SKIN_LABEL[k]} 피부 추천순</option>)}
                </optgroup>
              </select>
            </label>
          </div>

          {applied.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="적용한 필터">
              {applied.map((a) => (
                <li key={a.key}>
                  <button type="button" onClick={a.off} className="flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[14px] font-semibold text-white" aria-label={`${a.label} 필터 해제`}>
                    {a.label}
                    <span aria-hidden="true" className="text-white/60">✕</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {list.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-line px-6 py-14 text-center text-[17px] text-steel">
              조건에 맞는 제품이 없습니다. 필터를 몇 개 빼 보십시오.{" "}
              <button type="button" onClick={reset} className="font-semibold text-ink underline underline-offset-4">모두 지우기</button>
            </div>
          ) : (
            <>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
              {shown.map((p) => {
                const g = glance(p);
                return (
                  <li key={p.id}>
                    <Link href={`/p/${p.id}/`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-colors hover:border-ink">
                      <span className="relative block bg-[#FFF8D0] p-4">
                        <ProductThumb p={p} className="mx-auto h-28 w-28 sm:h-36 sm:w-36" />
                        <span className="absolute bottom-2.5 right-2.5"><PickButtons id={p.id} /></span>
                        <span className="absolute left-2.5 top-2.5 flex flex-wrap gap-1 text-[12.5px] font-semibold">
                          {marks[p.id] === "good" && <span className="rounded-md bg-tag-green-dot px-1.5 py-0.5 text-white">👍 맞아요</span>}
                          {marks[p.id] === "bad" && <span className="rounded-md bg-tag-red-dot px-1.5 py-0.5 text-white">👎 안 맞아요</span>}
                          <span className="rounded-md bg-white px-1.5 py-0.5 text-ink ring-1 ring-line">{categoryLabel[p.category]}</span>
                          {p.forMen && <span className="rounded-md bg-ink px-1.5 py-0.5 text-white">남성용</span>}
                          {isFunctional(p) && <span className="rounded-md bg-lemon px-1.5 py-0.5 text-ink">기능성</span>}
                        </span>
                      </span>
                      <span className="flex flex-1 flex-col p-3.5 sm:p-4">
                        <span className="text-[13px] font-medium text-steel">{p.brand}</span>
                        <span className="mt-1 line-clamp-2 min-h-[2.6em] text-[19.5px] font-extrabold leading-[1.3] tracking-[-0.02em]">{p.name}</span>
                        <FitLine p={p} className="mt-2 self-start" />
                        {p.concerns.length > 0 && (
                          <span className="mt-2.5 flex flex-wrap gap-1">
                            {p.concerns.slice(0, 3).map((c) => (
                              <span key={c} className={`rounded px-1.5 py-0.5 text-[13px] font-semibold ${HUE[CONCERN_HUE[c]].chip}`}>{concernLabel[c]}</span>
                            ))}
                          </span>
                        )}
                        {(() => {
                          if (marks[p.id]) return null;
                          const clash = Array.from(p.groups).filter((x) => badGroups.has(x)).map((x) => GROUPS[x].label.replace(/\(.*\)/, ""));
                          const like = keyBenefits(p).filter((h) => h.pos < 15 && goodGroups.has(h.group)).map((h) => GROUPS[h.group].label.replace(/\(.*\)/, ""));
                          if (clash.length)
                            return <span className="mt-2 block rounded-lg bg-tag-red-bg px-2 py-1 text-[13px] font-bold leading-4 text-tag-red-fg">비추: 안 맞았던 제품과 같은 {clash.slice(0, 2).join("·")} 포함</span>;
                          if (like.length)
                            return <span className="mt-2 block rounded-lg bg-tag-green-bg px-2 py-1 text-[13px] font-bold leading-4 text-tag-green-fg">추천: 맞았던 제품과 같은 {like.slice(0, 2).join("·")} 포함</span>;
                          return null;
                        })()}
                        {g.ings.length > 0 && (
                          <span className="mt-2 block text-[13.5px] text-steel">
                            <span className="font-semibold text-ink">핵심 성분</span> {g.ings.join(" · ")}
                          </span>
                        )}
                        <span className="mt-2 flex flex-wrap gap-1 text-[13px] font-medium">
                          <span className="rounded bg-fog px-1.5 py-0.5 text-steel">{textureLabel[p.texture]}</span>
                          {g.flags.map((f) => (
                            <span key={f.t} className={`rounded px-1.5 py-0.5 ${f.tone === "good" ? "bg-tag-green-bg text-tag-green-fg" : f.tone === "warn" ? "bg-amber-wash text-amber" : "bg-fog text-steel"}`}>{f.t}</span>
                          ))}
                        </span>
                        <span className="mt-auto flex items-baseline justify-between gap-2 pt-3">
                          <span className="rounded-md bg-lemon/70 px-1.5 text-[18px] font-extrabold tabular-nums">{priceOf(p).toLocaleString()}원</span>
                          <span className="text-[13px] tabular-nums text-mist">{p.countUnit ? `1${p.countUnit}당` : "10ml당"} {Math.round(unit(p)).toLocaleString()}원</span>
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Pager page={page} pages={pages} go={go} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
