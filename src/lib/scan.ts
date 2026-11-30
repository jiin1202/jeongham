// 얼굴 사진 스캔: 서버(AI)가 보이는 특징을 0~3 단계로 추정하고, 진단 답을 미리 채운다.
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
  signals: ScanSignals;
  notes: string[];
  confidence: "low" | "medium" | "high";
  at?: string;
};

export const ISSUE_TEXT: Record<ScanIssue, string> = {
  none: "",
  no_face: "얼굴이 잘 안 보여요. 얼굴이 화면 가운데 오게 다시 찍어 주세요.",
  multiple_faces: "얼굴이 여러 개 보여요. 혼자 나온 사진으로 다시 찍어 주세요.",
  too_dark: "사진이 어두워요. 창가나 밝은 조명 앞에서 다시 찍어 주세요.",
  blurry: "사진이 흐려요. 흔들리지 않게 다시 찍어 주세요.",
  makeup_or_filter: "필터나 보정, 메이크업이 있으면 피부가 잘 안 보여요. 기본 카메라로 맨얼굴을 찍어 주세요.",
  not_frontal: "정면이 아니에요. 카메라를 정면으로 보고 다시 찍어 주세요.",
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
  const ranked = CONCERN_OF.map(([k, c]) => ({ c, v: s.signals[k] }))
    .filter((x) => x.v >= 2)
    .sort((a, b) => b.v - a.v);
  const concerns: Concern[] = [];
  for (const r of ranked) if (!concerns.includes(r.c) && concerns.length < 2) concerns.push(r.c);
  return { ...base, feel: FEEL[s.skinType], concerns: concerns.length ? concerns : base.concerns, scan: { ...s, at: new Date().toISOString().slice(0, 10) } };
}

/** 첫 스캔과 최근 스캔 비교. 모든 특징은 낮을수록 좋다(번들거림·붉은기·트러블 등) */
export type ScanDelta = { key: keyof ScanSignals; from: number; to: number; diff: number };
export function compareScans(first: { signals: ScanSignals }, last: { signals: ScanSignals }): ScanDelta[] {
  return (Object.keys(first.signals) as (keyof ScanSignals)[])
    .map((key) => ({ key, from: first.signals[key], to: last.signals[key], diff: last.signals[key] - first.signals[key] }))
    .sort((a, b) => a.diff - b.diff || b.from - a.from);
}
