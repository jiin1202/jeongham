"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { categoryLabel, type Category } from "@/lib/model";

type Row = { name: string; count: number; px: boolean; forMen: number; avgPrice: number; bestRank: number; categories: Category[] };
const brandHref = (b: string) => `/brands/${encodeURIComponent(b)}/`;

type Sort = "name" | "count" | "popular" | "cheap" | "pricey" | "men";
const SORTS: { v: Sort; label: string }[] = [
  { v: "name", label: "가나다순" },
  { v: "count", label: "제품 많은 순" },
  { v: "popular", label: "인기 브랜드순" },
  { v: "cheap", label: "평균 가격 낮은 순" },
  { v: "pricey", label: "평균 가격 높은 순" },
  { v: "men", label: "남성 제품 많은 순" },
];
const CATS: Category[] = ["cleanser", "toner", "serum", "moisturizer", "allinone", "sun", "pad", "sheet", "pack", "patch"];

// 가나다순에서 묶음 제목: 한글은 초성, 영문은 A-Z, 숫자·기호는 #
const CHO = ["ㄱ", "ㄱ", "ㄴ", "ㄷ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅂ", "ㅅ", "ㅅ", "ㅇ", "ㅈ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
function initial(name: string) {
  const c = name.charCodeAt(0);
  if (c >= 0xac00 && c <= 0xd7a3) return CHO[Math.floor((c - 0xac00) / 588)];
  if (/[a-z]/i.test(name[0])) return name[0].toUpperCase();
  return "#";
}
const TILES = ["bg-[#FFF1A8]", "bg-[#D9F0E4]", "bg-[#DEEBFA]", "bg-[#FCE3D8]", "bg-[#EAE3F7]", "bg-[#EFE9DD]"];
const tile = (name: string) => TILES[Array.from(name).reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0) % TILES.length];
const won = (n: number) => `${(Math.round(n / 100) / 100).toLocaleString()}만 원`;

export default function BrandList({ brands }: { brands: Row[] }) {
  const [q, setQ] = useState("");
  const [px, setPx] = useState(false);
  const [cat, setCat] = useState<Category | "all">("all");
  const [sort, setSort] = useState<Sort>("name");

  const list = useMemo(() => {
    const k = q.trim().replace(/\s/g, "").toLowerCase();
    const out = brands.filter(
      (b) => (!k || b.name.replace(/\s/g, "").toLowerCase().includes(k)) && (!px || b.px) && (cat === "all" || b.categories.includes(cat))
    );
    const by: Record<Sort, (a: Row, b: Row) => number> = {
      name: (a, b) => a.name.localeCompare(b.name, "ko"),
      count: (a, b) => b.count - a.count || a.name.localeCompare(b.name, "ko"),
      popular: (a, b) => a.bestRank - b.bestRank,
      cheap: (a, b) => a.avgPrice - b.avgPrice,
      pricey: (a, b) => b.avgPrice - a.avgPrice,
      men: (a, b) => b.forMen - a.forMen || b.count - a.count,
    };
    return [...out].sort(by[sort]).filter((b) => sort !== "men" || b.forMen > 0);
  }, [q, px, cat, sort, brands]);

  // 가나다순일 때만 초성별로 묶어 보여 줍니다
  const sections = useMemo(() => {
    if (sort !== "name") return [{ title: "", items: list }];
    const m = new Map<string, Row[]>();
    for (const b of list) m.set(initial(b.name), [...(m.get(initial(b.name)) ?? []), b]);
    return Array.from(m, ([title, items]) => ({ title, items }));
  }, [list, sort]);

  const chip = (on: boolean) => `shrink-0 rounded-full px-3.5 py-2 text-[15px] font-semibold transition-colors ${on ? "bg-lemon text-ink ring-1 ring-lemon-deep" : "bg-fog text-steel hover:text-ink"}`;

  return (
    <>
      <div className="relative mt-6">
        <label htmlFor="bq" className="sr-only">브랜드 검색</label>
        <input id="bq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="브랜드 이름으로 검색  예) 닥터지" className="h-14 w-full max-w-xl rounded-[14px] border-2 border-ink bg-white px-5 text-[18px] outline-none placeholder:text-mist" />
      </div>

      <div className="-mx-5 mt-4 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label="제품 종류">
        <div className="flex w-max gap-1.5 sm:w-auto sm:flex-wrap">
          <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")} className={chip(cat === "all")}>종류 전체</button>
          {CATS.map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={chip(cat === c)}>{categoryLabel[c]} 있는 곳</button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-[16px]">
          <span className="text-steel">정렬</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-10 rounded-xl border border-line bg-white px-3 font-semibold">
            {SORTS.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}
          </select>
        </label>
        <button type="button" aria-pressed={px} onClick={() => setPx(!px)} className={`${chip(px)} py-2`}>PX에서도 파는 브랜드만</button>
        <span className="ml-auto text-[15px] text-steel" aria-live="polite"><b className="text-ink">{list.length}</b>곳</span>
      </div>

      {sort === "name" && sections.length > 1 && (
        <nav aria-label="초성으로 이동" className="-mx-5 mt-4 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <ul className="flex w-max gap-1 sm:w-auto sm:flex-wrap">
            {sections.map((s) => (
              <li key={s.title}>
                <a href={`#i-${s.title}`} className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-fog px-2 text-[15px] font-bold text-steel hover:bg-ink hover:text-white">{s.title}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {list.length === 0 ? (
        <p className="mt-8 text-[17px] text-steel">찾는 브랜드가 없습니다. 이름을 다르게 입력해 보십시오.</p>
      ) : (
        sections.map((s) => (
          <section key={s.title || "all"} id={s.title ? `i-${s.title}` : undefined} className="mt-7 scroll-mt-24">
            {s.title && (
              <h2 className="mb-3 flex items-center gap-3">
                <span className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-ink px-2 text-[17px] font-extrabold text-lemon">{s.title}</span>
                <span className="h-px flex-1 bg-line" aria-hidden="true" />
              </h2>
            )}
            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
              {s.items.map((b) => (
                <li key={b.name}>
                  <Link href={brandHref(b.name)} className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-[0_1px_0_rgba(28,36,48,0.04)] transition-all hover:-translate-y-0.5 hover:border-ink hover:shadow-[0_12px_26px_-14px_rgba(28,36,48,0.35)]">
                    <span className="flex items-center gap-3">
                      <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[19.5px] font-extrabold text-ink ${tile(b.name)}`}>
                        {Array.from(b.name)[0]}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[18px] font-extrabold tracking-[-0.03em]">{b.name}</span>
                        <span className="block text-[13.5px] tabular-nums text-steel">제품 {b.count}개</span>
                      </span>
                    </span>
                    <span className="text-[13.5px] tabular-nums text-steel">평균 <b className="text-ink">{won(b.avgPrice)}</b></span>
                    <span className="mt-auto flex flex-wrap gap-1 text-[12.5px] font-bold">
                      {b.px && <span className="rounded bg-tag-green-bg px-1.5 py-0.5 text-tag-green-fg">PX 판매</span>}
                      {b.forMen > 0 && <span className="rounded bg-ink px-1.5 py-0.5 text-lemon">남성용 {b.forMen}</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
