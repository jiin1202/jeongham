import { GROUPS, type IngGroup } from "@/data/ingredients";
import { products, byId, categoryLabel, concernLabel, dailyUse, type Category, type Product, type SkinType } from "./model";
import { type Answers, type MineItem, concernsOf, skinTypeOf, skinTypeLabel } from "./quiz";

export type Pick = { product: Product; score: number; reasons: string[]; warnings: string[] };
export type Routine = {
  skin: SkinType;
  sensitive: boolean;
  steps: Category[];
  picks: Pick[];
  total: number;
  overBudget: boolean;
  candidates: number;
  excluded: number;
  notes: string[];
  plan: NonNullable<Answers["steps"]>;
  /** 예산과 별도로 주 1~3회 더하면 좋은 스페셜 케어(선택) */
  special: Pick[];
};

// 다른 사용자 평가(서버 연결 시 주입). productId → { avg, n }
export type Ratings = Record<string, { avg: number; n: number }>;
let RATINGS: Ratings = {};
export const setRatings = (r: Ratings) => (RATINGS = r);

const STEP_PLAN: Record<NonNullable<Answers["steps"]>, Category[]> = {
  min: ["cleanser", "allinone", "sun"],
  basic: ["cleanser", "toner", "moisturizer", "sun"],
  full: ["cleanser", "toner", "serum", "moisturizer", "sun"],
};

/**
 * 메이크업 지우는 용도(1차 세안) 제품인지. 루틴의 세안 단계는 매일 쓰는 폼·젤·크림 클렌저로만 고른다.
 * 예전엔 지성에 '클렌징티슈', 건성에 '클렌징오일'이 1순위로 나왔다(12/7 발견).
 * '젤 투 워터'는 물로 씻는 젤 클렌저라 뺀다. 제품 목록·검색에서는 그대로 보인다.
 */
export function isMakeupRemover(p: Product) {
  if (p.category !== "cleanser" || /젤\s?투\s?워터/.test(p.name)) return false;
  return /티슈|오일|밤|밀크|미셀라|클렌징\s?워터/.test(p.name);
}

/**
 * 조합을 찾을 때 단계별 후보: 점수 상위 6개 + (상위 20개 안에서) 가장 싼 4개.
 * 상위 6개만 보면 저예산(5만 원)에서 예산 안 조합을 못 찾는 경우가 많았다(12/7).
 */
const TOP_BY_SCORE = 6;
const CHEAP_POOL = 20;
const CHEAP_EXTRA = 4;
function stepCandidates(list: Pick[]): Pick[] {
  const sorted = [...list].sort((x, y) => y.score - x.score);
  const top = sorted.slice(0, TOP_BY_SCORE);
  const cheap = sorted
    .slice(TOP_BY_SCORE, CHEAP_POOL)
    .sort((x, y) => x.product.price - y.product.price)
    .slice(0, CHEAP_EXTRA);
  return [...top, ...cheap];
}
const isExfoliant = (p: Product) => p.activeStrong.some((x) => x === "aha" || x === "bha");

export function isSensitive(a: Answers) {
  return a.sensitive === "often" || a.concerns.includes("redness");
}

const g = (x: IngGroup) => GROUPS[x].label;

export function scoreProduct(p: Product, a: Answers): { score: number; reasons: string[]; warnings: string[] } | null {
  const skin = skinTypeOf(a);
  const sensitive = isSensitive(a);
  const reasons: string[] = [];
  const warnings: string[] = [];
  let score = 0;

  // 1) 피부 타입: 제조사 표기 + 제형
  if (!p.skin.includes(skin)) score -= 25;
  else score += p.allSkin ? 12 : 22;
  if (!p.allSkin && p.skin.includes(skin)) reasons.push(`제조사 표기 ${skinTypeLabel[skin]} 피부용`);
  if ((skin === "oily" || skin === "combo") && p.texture === "rich") {
    score -= 16;
    warnings.push("제형이 무거운 편이라 번들거릴 수 있습니다");
  }
  if ((skin === "oily" || skin === "combo") && p.texture === "light") score += 8;
  if (skin === "dry" && p.texture === "rich") score += 10;
  if (skin === "dry" && p.groups.has("clay")) score -= 10;

  // 2) 고민: 성분 근거 우선, 제품명 소구는 보조
  const byGroup = new Map<string, string[]>();
  for (const c of concernsOf(a)) {
    if (p.concerns.includes(c)) {
      score += 24;
      const hit = p.hits.find((h) => GROUPS[h.group].kind === "benefit" && conGroups[c].includes(h.group));
      const k = hit ? g(hit.group) : "";
      byGroup.set(k, [...(byGroup.get(k) ?? []), concernLabel[c]]);
    } else if (p.claimConcerns.includes(c)) {
      score += 8;
    }
  }
  byGroup.forEach((cs, k) => reasons.push(k ? `${k} 함유, ${cs.join("·")} 케어` : `${cs.join("·")} 케어 성분`));

  // 각질 케어 성분이 앞쪽에 있는 바르는 제품: 입문자는 감점, 사용법 안내
  const leaveOnExf = p.category !== "cleanser" && p.activeStrong.some((x) => x === "aha" || x === "bha");
  if (leaveOnExf) {
    warnings.push("각질 케어 성분이 앞쪽에 있습니다. 처음엔 이틀에 한 번, 저녁에만 써 보십시오");
    if (a.current === "none" || a.current === "aio") score -= 12;
  }

  // 3) 예민도
  if (sensitive) {
    if (p.activeStrong.length) return null;
    score -= p.irritation * 5;
    if (p.forSensitive) {
      score += 10;
      reasons.push("제조사 표기 민감 피부용");
    }
    if (p.fragranceFree) {
      score += 8;
      reasons.push("향료·정유 없음");
    }
    if (["cica", "panthenol", "allantoin", "betaglucan", "ceramide"].some((x) => p.groups.has(x as IngGroup))) score += 6;
  } else {
    score -= p.irritation * (a.sensitive === "sometimes" ? 3 : 1);
  }
  if (p.irritation >= 4) warnings.push("향·자극 가능 성분이 여럿 들어 있습니다");

  // 4) 면도
  if (a.shave === "daily" && p.category !== "sun" && p.category !== "cleanser") {
    const soothe = (["panthenol", "cica", "allantoin"] as IngGroup[]).find((x) => p.groups.has(x));
    if (soothe) {
      score += 8;
      reasons.push(`${g(soothe)}로 면도 후 진정`);
    }
    if (p.groups.has("menthol") || p.hits.some((h) => h.group === "alcohol" && h.pos < 6)) score -= 6;
  }

  // 5) 선크림 사용감
  if (p.category === "sun") {
    if (a.sunPain === "sticky") {
      if (p.sunForm === "stick" || p.sunForm === "serum" || p.sunForm === "gel") {
        score += 14;
        reasons.push(p.sunForm === "stick" ? "손에 안 묻는 스틱형" : "가벼운 제형");
      }
      if (p.texture === "rich") score -= 8;
    }
    if (a.sunPain === "white") {
      if (p.sunFilter === "chemical") {
        score += 12;
        reasons.push("유기자차라 백탁이 적은 편");
      }
      if (p.sunFilter === "mineral") score -= 14;
    }
    if (a.sunPain === "eyes") {
      if (p.sunFilter === "mineral") {
        score += 14;
        reasons.push("무기자차라 눈 시림이 덜한 편");
      }
      if (p.sunFilter === "chemical") score -= 8;
    }
  }

  // 6) 다른 사용자 평가
  const rt = RATINGS[p.id];
  if (rt && rt.n >= 3) {
    score += (rt.avg - 3) * 6;
    if (rt.avg >= 4) reasons.push(`정함 사용자 만족도 ${rt.avg.toFixed(1)}점`);
  }

  if (p.forMen && (a.current === "none" || a.current === "aio")) score += 2;

  return { score, reasons: Array.from(new Set(reasons)).slice(0, 3), warnings };
}

const conGroups: Record<string, IngGroup[]> = {
  trouble: ["bha", "teatree", "houttuynia", "zinc"],
  pore: ["bha", "clay", "niacinamide", "zinc", "retinoid"],
  oil: ["zinc", "clay", "bha", "niacinamide"],
  dry: ["hyaluronic", "ceramide", "squalane", "butter", "occlusive"],
  redness: ["cica", "panthenol", "allantoin", "betaglucan"],
  tone: ["vitc", "niacinamide", "tranexamic", "arbutin", "glutathione"],
  aging: ["retinoid", "adenosine", "peptide", "pdrn"],
};

function routineConflicts(list: Product[]) {
  const notes: string[] = [];
  const has = (x: IngGroup) => list.filter((p) => p.activeStrong.includes(x));
  const ret = has("retinoid");
  const exf = [...has("bha"), ...has("aha")];
  if (ret.length && exf.length) notes.push("레티노이드와 각질 케어(AHA·BHA) 제품이 함께 있습니다. 같은 날 겹치지 말고 번갈아 쓰십시오.");
  if (ret.length) notes.push(`${ret.map((p) => p.name).join(", ")}은(는) 저녁에만 쓰십시오.`);
  if (exf.length && !list.some((p) => p.category === "sun")) notes.push("각질 케어 성분은 햇빛에 예민해질 수 있어 선크림이 꼭 필요합니다.");
  return notes;
}

export function buildRoutine(a: Answers): Routine {
  const plan = a.steps ?? "basic";
  const r = buildFor(a, plan);
  if (r.overBudget && plan !== "min") {
    const m = buildFor(a, "min");
    if (!m.overBudget) {
      m.notes.unshift("원하는 단계로는 예산을 넘어서, 예산에 맞게 세안·올인원·선크림 3단계로 줄였습니다.");
      return m;
    }
  }
  return r;
}

function buildFor(a: Answers, plan: NonNullable<Answers["steps"]>): Routine {
  const skin = skinTypeOf(a);
  const sensitive = isSensitive(a);
  const steps = STEP_PLAN[plan];
  const budget = a.budget ?? 999999;

  let excluded = 0;
  // 레티노이드는 탄력·잔주름 고민을 고른 사람에게만(입문 루틴에 부담, 12/7 사용자 결정)
  const allowRetinoid = a.concerns.includes("aging");
  const perStep: Pick[][] = steps.map((cat) => {
    const list: Pick[] = [];
    for (const p of products.filter((x) => x.category === cat && !isMakeupRemover(x) && (allowRetinoid || !x.activeStrong.includes("retinoid")))) {
      const r = scoreProduct(p, a);
      if (!r) {
        excluded++;
        continue;
      }
      list.push({ product: p, ...r });
    }
    return stepCandidates(list);
  });
  const candidates = products.filter((p) => steps.includes(p.category)).length;

  let best: Pick[] | null = null;
  let bestScore = -Infinity;
  let soft: Pick[] | null = null;
  let softScore = -Infinity;
  // flags: 1 = 레티노이드 있음, 2 = 각질 케어(AHA·BHA) 있음(세안제 포함). 둘이 같은 루틴에 들어가지 않게 한다.
  const walk = (i: number, acc: Pick[], total: number, score: number, actives: number, flags: number) => {
    if (i === perStep.length) {
      if (total <= budget && score > bestScore) {
        bestScore = score;
        best = [...acc];
      }
      const s2 = score - (Math.max(0, total - budget) / 1000) * 2;
      if (s2 > softScore) {
        softScore = s2;
        soft = [...acc];
      }
      return;
    }
    for (const pick of perStep[i]) {
      const act = pick.product.activeStrong.length > 0 && pick.product.category !== "cleanser" ? 1 : 0;
      if (actives + act > 1) continue; // 남기는 단계의 강한 활성 성분은 1개까지
      const f = flags | (pick.product.activeStrong.includes("retinoid") ? 1 : 0) | (isExfoliant(pick.product) ? 2 : 0);
      if (f === 3) continue; // 레티노이드 + 각질 케어는 입문 루틴에서 함께 추천하지 않는다
      acc.push(pick);
      walk(i + 1, acc, total + pick.product.price, score + pick.score, actives + act, f);
      acc.pop();
    }
  };
  walk(0, [], 0, 0, 0, 0);

  const picks: Pick[] = (best ?? soft ?? []) as Pick[];
  const total = picks.reduce((s, p) => s + p.product.price, 0);
  const notes: string[] = [];
  if (!best) notes.push("예산 안에 들어오는 조합이 없습니다. 예산을 조금 넘더라도 피부에 맞는 쪽을 우선했습니다.");
  if (sensitive) notes.push("예민한 편이라 각질 케어·레티노이드 성분이 앞쪽에 있는 제품은 뺐습니다. 새 제품은 턱선에 먼저 2~3일 테스트해 보십시오.");
  notes.push(...routineConflicts(picks.map((p) => p.product)));
  if (a.concerns.includes("trouble") && a.sensitive === "often") notes.push("트러블이 계속되거나 심해지면 화장품보다 피부과 진료가 먼저입니다.");

  return { skin, sensitive, steps, picks, total, overBudget: !best, candidates, excluded, notes, plan, special: specialCare(a, picks.map((p) => p.product)) };
}

// 고민별로 어울리는 스페셜 케어 종류(앞쪽이 우선)
const SPECIAL_FOR: Record<string, Category[]> = {
  trouble: ["patch", "pad", "pack"],
  pore: ["pack", "patch", "pad"],
  oil: ["pack", "pad"],
  dry: ["sheet", "pack"],
  redness: ["sheet", "pad"],
  tone: ["sheet", "pad"],
  aging: ["sheet", "pack"],
};

export function patchKind(p: Product): "trouble" | "nose" | "other" {
  if (/코팩|코 팩|블랙헤드|돼지코/.test(p.fullName)) return "nose";
  if (/트러블|스팟|여드름|아크네|블레미쉬|하이드로콜로이드|뾰루지|진정 패치|시카 패치/.test(p.fullName)) return "trouble";
  return "other";
}

/** 루틴에 더할 스페셜 케어 최대 2개. 루틴에 이미 강한 활성 성분이 있으면 겹치지 않게 뺀다. */
export function specialCare(a: Answers, routine: Product[]): Pick[] {
  const routineActive = routine.some((p) => p.activeStrong.length > 0 && p.category !== "cleanser");
  const order: Category[] = [];
  for (const c of a.concerns) for (const cat of SPECIAL_FOR[c] ?? []) if (!order.includes(cat)) order.push(cat);
  if (!order.length) order.push("sheet", "pack");
  const out: Pick[] = [];
  for (const cat of order) {
    if (out.length >= 2) break;
    let best: Pick | null = null;
    for (const p of products) {
      if (p.category !== cat) continue;
      if (routineActive && p.activeStrong.length) continue;
      if (p.price < 3000) continue; // 체험용 소용량은 제외
      if (cat === "patch") {
        const kind = patchKind(p);
        const want = a.concerns.includes("trouble") && kind === "trouble" ? true : (a.concerns.includes("pore") || a.concerns.includes("oil")) && kind === "nose" ? true : a.concerns.includes("aging") && kind === "other";
        if (!want) continue;
      }
      const r = scoreProduct(p, a);
      if (!r) continue;
      // 고민 성분 근거가 있는 것만(패치는 종류로 판단)
      if (cat !== "patch" && !a.concerns.some((c) => p.concerns.includes(c)) && a.concerns.length) continue;
      if (!best || r.score > best.score || (r.score === best.score && p.price < best.product.price)) best = { product: p, ...r };
    }
    if (best) out.push(best);
  }
  return out;
}

export function pickFor(id: string, a: Answers): Pick | null {
  const p = byId.get(id);
  if (!p) return null;
  const r = scoreProduct(p, a);
  return { product: p, score: r?.score ?? 0, reasons: r?.reasons ?? [], warnings: r?.warnings ?? [] };
}

export function daysToEmpty(p: Product) {
  return Math.max(7, Math.round((p.volume * p.units) / dailyUse[p.category]));
}

// ── 지금 쓰는 제품 검사 ────────────────────────
export type CheckResult = { level: "good" | "caution" | "bad"; title: string; detail: string[] };

export function checkProducts(list: Product[], a: Answers | null): CheckResult[] {
  const actives = (x: IngGroup) => list.filter((p) => p.activeStrong.includes(x) && p.category !== "cleanser");
  return list.map((p) => {
    const detail: string[] = [];
    let level: CheckResult["level"] = "good";
    const bump = (l: CheckResult["level"]) => {
      if (l === "bad" || (l === "caution" && level === "good")) level = l;
    };
    if (a) {
      const skin = skinTypeOf(a);
      if (!p.skin.includes(skin)) {
        bump("caution");
        detail.push(`제조사가 표기한 대상 피부(${p.spec})가 ${skinTypeLabel[skin]} 피부와 다릅니다.`);
      }
      if ((skin === "oily" || skin === "combo") && p.texture === "rich") {
        bump("caution");
        detail.push("버터·밀폐 보습 성분이 앞쪽에 있어 번들거림이 늘 수 있습니다.");
      }
      if (isSensitive(a)) {
        if (p.activeStrong.length) {
          bump("bad");
          detail.push(`${p.activeStrong.map(g).join(", ")} 성분이 들어 있습니다. 예민하면 매일 쓰기보다 주 2~3회로 줄여 보십시오.`);
        }
        if (p.irritation >= 3) {
          bump("caution");
          detail.push("향료·알레르기 유발 향 성분·에탄올 등 자극 가능 성분이 있습니다.");
        }
      }
      const hit = a.concerns.filter((c) => p.concerns.includes(c));
      if (hit.length) detail.push(`${hit.map((c) => concernLabel[c]).join(", ")} 고민에 맞는 성분이 있습니다.`);
    }
    const ret = actives("retinoid");
    const exf = [...actives("bha"), ...actives("aha")];
    if (p.activeStrong.includes("retinoid") && exf.length) {
      bump("bad");
      detail.push(`레티노이드와 각질 케어 제품(${exf.map((x) => x.name).join(", ")})을 함께 쓰고 있습니다. 같은 날 겹치지 말고 번갈아 쓰십시오.`);
    }
    if ((p.activeStrong.includes("bha") || p.activeStrong.includes("aha")) && ret.length && !p.activeStrong.includes("retinoid")) {
      bump("bad");
      detail.push("레티노이드 제품과 같은 날 쓰면 자극이 겹칠 수 있습니다.");
    }
    if (exf.length > 1 && exf.includes(p)) {
      bump("caution");
      detail.push(`각질 케어 성분 제품이 ${exf.length}개입니다. 하나로 줄여도 충분합니다.`);
    }
    if (p.activeStrong.includes("vitc") && exf.length && !exf.includes(p)) {
      bump("caution");
      detail.push("순수 비타민C는 AHA·BHA와 같은 시간대에 쓰면 따가울 수 있습니다. 아침·저녁으로 나눠 쓰십시오.");
    }
    const same = list.filter((x) => x.category === p.category);
    if (same.length > 1 && p.category !== "serum") {
      bump("caution");
      detail.push(`${categoryLabel[p.category]} 제품이 ${same.length}개입니다. 하나만 써도 충분합니다.`);
    }
    if (!detail.length) detail.push("특별히 걸리는 점은 없습니다.");
    const title = level === "good" ? "잘 맞습니다" : level === "caution" ? "확인 필요" : "주의";
    return { level, title, detail };
  });
}

// ── 공유 링크 ────────────────────────────────
export function encodeAnswers(a: Answers) {
  const s = JSON.stringify(a);
  return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function decodeAnswers(code: string): Answers | null {
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const s = decodeURIComponent(escape(atob(b64)));
    const a = JSON.parse(s);
    if (!Array.isArray(a.concerns)) return null;
    return a as Answers;
  } catch {
    return null;
  }
}

// ── 예산이 모자랄 때 사는 순서 ────────────────────────
// 피부에 미치는 영향이 큰 기본 단계부터. 고민이 있으면 그 고민을 직접 다루는 단계를 앞으로 당긴다.
const BUY_BASE: Partial<Record<Category, number>> = { sun: 1, moisturizer: 2, allinone: 2, cleanser: 3, serum: 4, toner: 5 };
const BUY_WHY: Partial<Record<Category, string>> = {
  sun: "자외선은 트러블 자국·잡티를 짙게 만듭니다. 다른 걸 아껴도 이건 먼저입니다.",
  moisturizer: "피부가 버티는 힘(장벽)을 지키는 단계입니다. 건조·트러블 모두 여기서 시작합니다.",
  allinone: "스킨·로션을 한 번에. 단계를 줄여도 보습은 빠지면 안 됩니다.",
  cleanser: "지금 쓰는 세안제가 순하면 다 쓸 때까지 그대로 써도 됩니다.",
  serum: "고민을 직접 다루는 단계입니다. 기본이 갖춰진 다음에 더하면 효과를 보기 쉽습니다.",
  toner: "있으면 좋지만 없어도 루틴이 무너지지 않습니다. 가장 나중에 사도 됩니다.",
};

export type BuyStep = { pick: Pick; order: number; why: string; cumulative: number; withinBudget: boolean };

export function buyOrder(picks: Pick[], budget: number, a: Answers): BuyStep[] {
  const concernDriven = (p: Product) => p.category === "serum" && a.concerns.some((c) => p.concerns.includes(c));
  const sorted = [...picks].sort((x, y) => {
    const rx = (BUY_BASE[x.product.category] ?? 6) - (concernDriven(x.product) ? 1.5 : 0);
    const ry = (BUY_BASE[y.product.category] ?? 6) - (concernDriven(y.product) ? 1.5 : 0);
    return rx - ry || x.product.price - y.product.price;
  });
  let cum = 0;
  return sorted.map((pick, i) => {
    cum += pick.product.price;
    const why = concernDriven(pick.product) && pick.product.category === "serum"
      ? `${a.concerns.map((c) => concernLabel[c]).join("·")} 고민을 직접 다루는 단계라 앞으로 당겼습니다.`
      : BUY_WHY[pick.product.category] ?? "";
    return { pick, order: i + 1, why, cumulative: cum, withinBudget: cum <= budget };
  });
}

// ── 지금 쓰는 루틴 진단 ────────────────────────
// 현재 제품과 바르는 순서를 보고 1) 잘하고 있는 것 2) 바꾸면 좋은 것 3) 순서 4) 빠진 단계를 정리한다.
// 추천을 바로 내밀기 전에 '지금 방식'부터 피드백하고, 멀쩡한 건 그대로 쓰게 해 불필요한 구매를 줄인다.
const APPLY_ORDER: Partial<Record<Category, number>> = { cleanser: 0, pad: 1, toner: 2, serum: 3, moisturizer: 4, allinone: 4, sun: 5 };
const isMoist = (c: Category) => c === "moisturizer" || c === "allinone";

export type MineReview = {
  items: { item: MineItem; product: Product | null; level: "good" | "caution" | "bad" | "unknown"; notes: string[] }[];
  keep: Category[]; // 이 종류는 지금 쓰는 걸 다 쓸 때까지 그대로
  orderIssues: string[];
  missing: { cat: Category; why: string }[];
  summary: string;
};

export function reviewCurrent(items: MineItem[], a: Answers): MineReview {
  const prods = items.map((it) => (it.id ? byId.get(it.id) ?? null : null));
  const known = prods.filter(Boolean) as Product[];
  const checks = checkProducts(known, a);
  const byProd = new Map(known.map((p, i) => [p.id, checks[i]]));
  const rows = items.map((item, i) => {
    const p = prods[i];
    if (!p) return { item, product: null, level: "unknown" as const, notes: ["목록에 없는 제품이라 성분은 보지 못했습니다. 종류와 순서만 봤습니다."] };
    const c = byProd.get(p.id)!;
    return { item, product: p, level: c.level, notes: c.detail };
  });

  // 순서: 묽은 것 → 진한 것, 선크림은 아침 마지막
  const orderIssues: string[] = [];
  const seq = items.map((it) => it.cat).filter((c) => APPLY_ORDER[c] !== undefined);
  for (let i = 0; i < seq.length - 1; i++) {
    const x = seq[i], y = seq[i + 1];
    if ((APPLY_ORDER[x] ?? 0) > (APPLY_ORDER[y] ?? 0)) {
      if (x === "sun") orderIssues.push("선크림을 다른 제품보다 먼저 바르고 있습니다. 선크림은 아침 마지막 단계여야 막이 제대로 생깁니다.");
      else if (isMoist(x) && y === "serum") orderIssues.push("크림·로션 다음에 세럼을 바르고 있습니다. 묽은 세럼을 먼저, 크림은 나중에 발라야 흡수가 잘 됩니다.");
      else orderIssues.push(`${categoryLabel[x]} 단계를 ${categoryLabel[y]} 단계보다 먼저 하고 있습니다. 보통 묽은 것부터 진한 것 순서입니다.`);
    }
  }
  if (seq.includes("cleanser") && seq[0] !== "cleanser") orderIssues.push("세안은 가장 먼저 해야 합니다. 세안 전에 바른 제품은 씻겨 나갑니다.");

  // 빠진 단계
  const cats = new Set(items.map((it) => it.cat));
  const missing: MineReview["missing"] = [];
  if (!cats.has("sun")) missing.push({ cat: "sun", why: "선크림이 없습니다. 트러블 자국과 잡티를 짙게 만드는 자외선을 막는, 가장 효과가 큰 단계입니다." });
  if (!cats.has("moisturizer") && !cats.has("allinone")) missing.push({ cat: "moisturizer", why: "보습 단계가 없습니다. 번들거려도 보습을 빼면 피부가 기름을 더 내는 경우가 많습니다." });
  if (!cats.has("cleanser")) missing.push({ cat: "cleanser", why: "세안제가 없습니다. 물 세안만으로는 선크림·피지가 남기 쉽습니다." });

  // 그대로 써도 되는 종류: 문제없는 제품이 있는 종류(모르는 제품은 판단 보류)
  const keep = Array.from(new Set(rows.filter((r) => r.level === "good" && r.product).map((r) => (isMoist(r.item.cat) ? "moisturizer" : r.item.cat))));

  const bad = rows.filter((r) => r.level === "bad").length;
  const caution = rows.filter((r) => r.level === "caution").length;
  const good = rows.filter((r) => r.level === "good").length;
  const parts: string[] = [];
  if (good) parts.push(`${good}개는 지금 피부에 잘 맞습니다`);
  if (bad + caution) parts.push(`${bad + caution}개는 바꾸거나 쓰는 법을 조정하면 좋습니다`);
  if (orderIssues.length) parts.push("바르는 순서도 고칠 데가 있습니다");
  if (missing.length) parts.push(`${missing.map((m) => categoryLabel[m.cat]).join("·")} 단계가 빠져 있습니다`);
  const summary = parts.length ? parts.join(", ") + "." : "지금 루틴에 크게 걸리는 점은 없습니다.";

  return { items: rows, keep, orderIssues, missing, summary };
}
