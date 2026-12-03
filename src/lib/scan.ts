// 얼굴 사진 스캔: 서버(AI)가 보이는 특징을 0~100%(최대치=100)로 추정하고, 진단 답을 미리 채운다.
// 진단이 아니라 '첫 답 채우기'용 참고값이며, 사용자가 진단 질문에서 확인·수정한다. 사진은 저장하지 않는다.
import type { Concern, SkinType } from "./model";
import type { Answers } from "./quiz";

export type ScanIssue = "none" | "no_face" | "multiple_faces" | "too_dark" | "blurry" | "makeup_or_filter" | "not_frontal";
export type ScanSignals = { shine: number; tzoneShine: number; redness: number; blemishes: number; pores: number; dryness: number; darkSpots: number };
export type ScanResult = {
  ok: boolean;
  issue: ScanIssue;
  ageRange: "10대 후반" | "20대 초반" | "20대 중후반" | "30대 이상" | "알 수 없음";
  skinType: SkinType;
  /** 같은 사진을 3번 판단한 피부 타입 원래 답. 없으면(예전 기록) 한 번 판단한 것 */
  skinTypes?: SkinType[];
  signals: ScanSignals;
  notes: string[];
  confidence: "low" | "medium" | "high";
  /** 2 = 0~100% 점수. 없으면 예전 0~3단계 기록 */
  v?: 2;
  at?: string;
};

/** 예전(0~3단계) 기록을 0~100%로 맞춘다. 새 기록(v=2)은 그대로 */
export function toPct(signals: ScanSignals, v?: number): ScanSignals {
  if (v === 2) return signals;
  return Object.fromEntries(Object.entries(signals).map(([k, x]) => [k, Math.round((x / 3) * 100)])) as ScanSignals;
}
/** 피부 타입 판단이 일치했는지. 3회 판단이 모두 같을 때만 true(예전 기록은 한 번 판단한 값이라 true) */
export function skinTypeAgreed(s: { skinTypes?: SkinType[] }): boolean {
  const t = s.skinTypes;
  if (!t) return true;
  return t.length === 3 && t.every((x) => x === t[0]);
}
/** 이 이상이면 '눈에 띄는 고민'으로 본다(예전 2/3단계 = 67%에 해당) */
export const NOTICE_PCT = 60;
/** 재스캔에서 이 이상 차이 나야 변했다고 말한다(조명·각도 오차 감안) */
// 단일 판단 기준 같은 사진 흔들림 최대 20%p(이마·코 번들거림). 3회 중앙값 적용 후 다시 측정해 조정
export const CHANGE_PCT = 15;

export const ISSUE_TEXT: Record<ScanIssue, string> = {
  none: "",
  no_face: "얼굴이 잘 안 보입니다. 얼굴이 화면 가운데 오게 다시 찍어 주십시오.",
  multiple_faces: "얼굴이 여러 개 보입니다. 혼자 나온 사진으로 다시 찍어 주십시오.",
  too_dark: "사진이 어둡습니다. 창가나 밝은 조명 앞에서 다시 찍어 주십시오.",
  blurry: "사진이 흐립니다. 흔들리지 않게 다시 찍어 주십시오.",
  makeup_or_filter: "필터나 보정, 메이크업이 있으면 피부가 잘 안 보입니다. 기본 카메라로 맨얼굴을 찍어 주십시오.",
  not_frontal: "정면이 아닙니다. 카메라를 정면으로 보고 다시 찍어 주십시오.",
};

export const SIGNAL_LABEL: Record<keyof ScanSignals, string> = {
  shine: "번들거림(얼굴 전체)",
  tzoneShine: "번들거림(이마·코)",
  redness: "붉은기",
  blemishes: "트러블",
  pores: "모공",
  dryness: "건조·각질",
  darkSpots: "트러블 흔적·잡티",
};

const FEEL: Record<SkinType, NonNullable<Answers["feel"]>> = { dry: "tight", combo: "tzone", oily: "allshine", normal: "fine" };
const CONCERN_OF: [keyof ScanSignals, Concern][] = [
  ["blemishes", "trouble"],
  ["redness", "redness"],
  ["pores", "pore"],
  ["dryness", "dry"],
  ["darkSpots", "tone"],
  ["shine", "oil"],
  ["tzoneShine", "oil"],
];

/** 스캔 결과로 진단 답의 첫 두 질문(피부 느낌·고민)을 미리 채운다. 2단계 이상 보이는 것 중 높은 순 최대 2개 */
export function scanToAnswers(s: ScanResult, base: Answers): Answers {
  const sig = toPct(s.signals, s.v);
  const ranked = CONCERN_OF.map(([k, c]) => ({ c, v: sig[k] }))
    .filter((x) => x.v >= NOTICE_PCT)
    .sort((a, b) => b.v - a.v);
  const concerns: Concern[] = [];
  for (const r of ranked) if (!concerns.includes(r.c) && concerns.length < 2) concerns.push(r.c);
  return { ...base, feel: skinTypeAgreed(s) ? FEEL[s.skinType] : base.feel, concerns: concerns.length ? concerns : base.concerns, scan: { ...s, at: new Date().toISOString().slice(0, 10) } };
}

/** 첫 스캔과 최근 스캔 비교. 모든 특징은 낮을수록 좋다(번들거림·붉은기·트러블 등) */
export type ScanDelta = { key: keyof ScanSignals; from: number; to: number; diff: number };
export function compareScans(first: { signals: ScanSignals; v?: number }, last: { signals: ScanSignals; v?: number }): ScanDelta[] {
  const a = toPct(first.signals, first.v), b = toPct(last.signals, last.v);
  return (Object.keys(a) as (keyof ScanSignals)[])
    .map((key) => ({ key, from: a[key], to: b[key], diff: b[key] - a[key] }))
    .sort((a, b) => a.diff - b.diff || b.from - a.from);
}

// ── 총괄: 종합 피부 점수·피부 타입 설명·채우면 좋은 부분(AI 추정값으로 계산한 참고용, 진단 아님) ──
const WEIGHT: Record<keyof ScanSignals, number> = { blemishes: 1.5, redness: 1.2, pores: 1, dryness: 1, darkSpots: 1, shine: 0.8, tzoneShine: 0.6 };
/** 종합 피부 점수(높을수록 좋음). 특징 7개 퍼센트의 가중 평균을 100에서 뺀다 */
export function overallScore(signals: ScanSignals, v?: number): number {
  const p = toPct(signals, v);
  const keys = Object.keys(WEIGHT) as (keyof ScanSignals)[];
  const w = keys.reduce((a, k) => a + WEIGHT[k], 0);
  return Math.round(100 - keys.reduce((a, k) => a + p[k] * WEIGHT[k], 0) / w);
}
export const overallWord = (n: number) => (n >= 80 ? "좋은 편입니다" : n >= 60 ? "보통입니다" : n >= 40 ? "관리가 필요합니다" : "집중 관리가 필요합니다");

export const SKIN_DESC: Record<SkinType, string> = {
  dry: "건성: 수분과 유분이 모두 부족해서 세안 뒤 당기고 각질이 보이기 쉬운 타입입니다.",
  oily: "지성: 얼굴 전체에 유분이 많아 번들거리고 모공·트러블이 늘기 쉬운 타입입니다.",
  combo: "복합성: 이마·코는 번들거리고 볼은 보통이거나 건조한 타입입니다. 부위별로 다르게 챙기면 좋습니다.",
  normal: "중성: 유분과 수분이 비교적 고르게 맞는 타입입니다. 지금 상태를 지키는 게 목표입니다.",
};

const TIP: Record<keyof ScanSignals, string> = {
  shine: "유분 조절: 가벼운 젤·로션 제형으로 보습하고, 세안은 아침·저녁 2번이면 충분합니다.",
  tzoneShine: "이마·코 유분 조절: 가벼운 제형을 쓰고, 볼은 따로 보습해 주십시오.",
  redness: "진정: 자극이 적은 순한 제품 위주로, 각질 제거나 센 성분은 잠시 쉬어 주십시오.",
  blemishes: "트러블 관리: 세안 뒤 가벼운 보습, 손대지 않기. 아프거나 번지면 피부과 상담을 권합니다.",
  pores: "모공: 클렌징을 꼼꼼히 하고 유분을 조절하십시오. 선크림도 모공이 늘어지는 걸 막아줍니다.",
  dryness: "수분 채우기: 세안 직후 보습제를 바르고, 수분감 있는 토너·크림을 더하십시오.",
  darkSpots: "톤·흔적: 선크림을 매일 바르는 게 가장 중요합니다. 톤 케어 성분은 그다음입니다.",
};
export type CareFocus = { key: keyof ScanSignals; pct: number; tip: string };
/** 채우면 좋은 부분: 40% 이상인 특징 중 높은 순 최대 3개. 없으면 빈 배열 */
export function careFocus(signals: ScanSignals, v?: number): CareFocus[] {
  const p = toPct(signals, v);
  return (Object.keys(p) as (keyof ScanSignals)[])
    .filter((k) => p[k] >= 40)
    .sort((a, b) => p[b] - p[a])
    .slice(0, 3)
    .map((key) => ({ key, pct: p[key], tip: TIP[key] }));
}
