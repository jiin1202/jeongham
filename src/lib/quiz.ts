import type { Category, Concern, SkinType } from "./model";
import type { ScanResult } from "./scan";

/** 지금 쓰는 제품 하나. DB에 있으면 id, 없으면 종류(cat)와 이름만. 배열 순서 = 바르는 순서 */
export type MineItem = { id?: string; cat: Category; label?: string };

export type Answers = {
  feel?: "tight" | "tzone" | "allshine" | "fine";
  concerns: Concern[];
  /** 번들거리는 편(이마·코 또는 전체)인데 속은 당기는지. 유분·수분을 따로 보려고 묻는다 */
  tight?: "yes" | "no";
  /** 당기는 편인데 이마·코에 유분이 올라오는지 */
  shine?: "yes" | "no";
  sensitive?: "often" | "sometimes" | "rarely";
  shave?: "daily" | "few" | "rare";
  current?: "none" | "aio" | "few" | "many";
  steps?: "min" | "basic" | "full";
  sunPain?: "sticky" | "white" | "eyes" | "never";
  budget?: 50000 | 80000 | 120000 | 999999;
  /** 지금 쓰는 제품과 바르는 순서(선택) */
  mine?: MineItem[];
  /** 얼굴 사진 스캔 결과(선택). 사진 자체는 저장하지 않고 추정값만 */
  scan?: ScanResult;
};

export type Option<V> = { value: V; label: string; hint?: string };

export type Question =
  | { key: "feel"; title: string; sub?: string; type: "single"; options: Option<NonNullable<Answers["feel"]>>[] }
  | { key: "concerns"; title: string; sub?: string; type: "multi"; max: number; options: Option<Concern>[] }
  | { key: "tight"; title: string; sub?: string; type: "single"; options: Option<"yes" | "no">[] }
  | { key: "shine"; title: string; sub?: string; type: "single"; options: Option<"yes" | "no">[] }
  | { key: "sensitive"; title: string; sub?: string; type: "single"; options: Option<NonNullable<Answers["sensitive"]>>[] }
  | { key: "shave"; title: string; sub?: string; type: "single"; options: Option<NonNullable<Answers["shave"]>>[] }
  | { key: "current"; title: string; sub?: string; type: "single"; options: Option<NonNullable<Answers["current"]>>[] }
  | { key: "steps"; title: string; sub?: string; type: "single"; options: Option<NonNullable<Answers["steps"]>>[] }
  | { key: "sunPain"; title: string; sub?: string; type: "single"; options: Option<NonNullable<Answers["sunPain"]>>[] }
  | { key: "budget"; title: string; sub?: string; type: "single"; options: Option<NonNullable<Answers["budget"]>>[] };

export const questions: Question[] = [
  {
    key: "feel",
    type: "single",
    title: "세안하고 30분 뒤, 피부는 어떻습니까?",
    sub: "아무것도 안 바른 상태 기준",
    options: [
      { value: "tight", label: "당기고 건조합니다" },
      { value: "tzone", label: "이마·코만 번들거립니다" },
      { value: "allshine", label: "얼굴 전체가 번들거립니다" },
      { value: "fine", label: "딱히 느낌 없습니다" },
    ],
  },
  {
    key: "concerns",
    type: "multi",
    max: 2,
    title: "요즘 제일 신경 쓰이는 건?",
    sub: "최대 2개",
    options: [
      { value: "trouble", label: "트러블·여드름" },
      { value: "pore", label: "모공·블랙헤드" },
      { value: "oil", label: "번들거림" },
      { value: "dry", label: "건조·각질" },
      { value: "redness", label: "붉은기·예민함" },
      { value: "tone", label: "트러블 흔적·칙칙함" },
      { value: "aging", label: "탄력·잔주름" },
    ],
  },
  {
    key: "tight",
    type: "single",
    title: "번들거리는데, 속은 당기기도 하나요?",
    sub: "세안 직후나 오후에 속당김이 느껴지는지",
    options: [
      { value: "yes", label: "네, 겉은 번들거려도 속은 당깁니다" },
      { value: "no", label: "아니요, 당기지는 않습니다" },
    ],
  },
  {
    key: "shine",
    type: "single",
    title: "당기는데, 이마·코에는 유분이 올라오나요?",
    sub: "오후쯤 이마나 코가 번들거리는지",
    options: [
      { value: "yes", label: "네, 이마·코는 번들거립니다" },
      { value: "no", label: "아니요, 전체적으로 건조합니다" },
    ],
  },
  {
    key: "sensitive",
    type: "single",
    title: "새 제품 쓰면 따갑거나 뭐가 올라온 적 있습니까?",
    options: [
      { value: "often", label: "자주 그렇습니다" },
      { value: "sometimes", label: "가끔 그렇습니다" },
      { value: "rarely", label: "거의 없습니다" },
    ],
  },
  {
    key: "shave",
    type: "single",
    title: "면도는 얼마나 자주 합니까?",
    options: [
      { value: "daily", label: "거의 매일" },
      { value: "few", label: "2~3일에 한 번" },
      { value: "rare", label: "거의 안 합니다" },
    ],
  },
  {
    key: "current",
    type: "single",
    title: "지금은 몇 개 바르고 있습니까?",
    options: [
      { value: "none", label: "아무것도 안 바릅니다" },
      { value: "aio", label: "올인원 하나" },
      { value: "few", label: "2~3개" },
      { value: "many", label: "4개 이상" },
    ],
  },
  {
    key: "steps",
    type: "single",
    title: "루틴은 몇 단계가 좋습니까?",
    options: [
      { value: "min", label: "최소로", hint: "세안 · 올인원 · 선크림" },
      { value: "basic", label: "기본으로", hint: "세안 · 토너 · 보습 · 선크림" },
      { value: "full", label: "제대로", hint: "세안 · 토너 · 세럼 · 보습 · 선크림" },
    ],
  },
  {
    key: "sunPain",
    type: "single",
    title: "선크림 쓸 때 제일 싫은 건?",
    options: [
      { value: "sticky", label: "끈적이고 번들거림" },
      { value: "white", label: "얼굴이 하얗게 뜨는 것" },
      { value: "eyes", label: "눈이 시린 것" },
      { value: "never", label: "안 써봤습니다" },
    ],
  },
  {
    key: "budget",
    type: "single",
    title: "루틴 전체에 쓸 예산은?",
    sub: "올리브영 정상가 합계 기준, 기획 구성 포함",
    options: [
      { value: 50000, label: "5만 원 이하" },
      { value: 80000, label: "8만 원 이하" },
      { value: 120000, label: "12만 원 이하" },
      { value: 999999, label: "상관없습니다" },
    ],
  },
];

/** 빠른 버전: 피부 느낌·고민·예산 3개. 나머지는 기본값(단계 기본, 예민도·면도·선크림 취향 모름)으로 정한다 */
export const QUICK_KEYS: Question["key"][] = ["feel", "concerns", "budget"];
/** 자세한 버전(빠른 버전 끝에서 선택): 유분·수분 구분 질문(해당할 때만)과 나머지 5개 */
export const DETAIL_KEYS: Question["key"][] = ["tight", "shine", "sensitive", "shave", "current", "steps", "sunPain"];

export function skinTypeOf(a: Answers): SkinType {
  switch (a.feel) {
    case "tight":
      return a.shine === "yes" ? "combo" : "dry"; // 당기는데 이마·코는 번들거림 = 복합성
    case "tzone":
      return "combo";
    case "allshine":
      return "oily";
    default:
      return "normal";
  }
}

export const skinTypeLabel: Record<SkinType, string> = {
  dry: "건성",
  oily: "지성",
  combo: "복합성",
  normal: "중성",
};

export const concernLabel: Record<Concern, string> = {
  trouble: "트러블",
  pore: "모공",
  oil: "번들거림",
  dry: "건조",
  redness: "예민·붉은기",
  tone: "흔적·톤",
  aging: "탄력",
};

export function isComplete(a: Answers) {
  return questions.every((q) => {
    if (q.type === "multi") return a.concerns.length > 0;
    return a[q.key] !== undefined;
  });
}

/** 이 질문을 지금 물어야 하는지. 유분·수분 구분 질문은 앞선 답에 해당할 때만 묻는다 */
export function isAsked(key: Question["key"], a: Answers): boolean {
  if (key === "tight") return a.feel === "tzone" || a.feel === "allshine";
  if (key === "shine") return a.feel === "tight";
  return true;
}

/** 고민 목록 + 번들거리면서 속이 당기는 타입이면 건조 케어를 더한다(추천 점수 계산용) */
export function concernsOf(a: Answers): Concern[] {
  return a.tight === "yes" && !a.concerns.includes("dry") ? [...a.concerns, "dry"] : a.concerns;
}
