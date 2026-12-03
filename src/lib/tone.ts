// 피부 타입·고민별 색. 같은 피부·고민이면 어느 화면에서든 같은 색을 씁니다.
// (Tailwind가 클래스를 찾을 수 있도록 전체 문자열을 그대로 적어야 합니다.)
import type { Concern } from "./model";

export type Hue = "red" | "violet" | "blue" | "orange" | "pink" | "green" | "indigo" | "gray";

export const HUE: Record<Hue, { chip: string; dot: string; solid: string }> = {
  red: { chip: "bg-tag-red-bg text-tag-red-fg", dot: "bg-tag-red-dot", solid: "bg-tag-red-dot text-white" },
  violet: { chip: "bg-tag-violet-bg text-tag-violet-fg", dot: "bg-tag-violet-dot", solid: "bg-tag-violet-dot text-white" },
  blue: { chip: "bg-tag-blue-bg text-tag-blue-fg", dot: "bg-tag-blue-dot", solid: "bg-tag-blue-dot text-white" },
  orange: { chip: "bg-tag-orange-bg text-tag-orange-fg", dot: "bg-tag-orange-dot", solid: "bg-tag-orange-dot text-white" },
  pink: { chip: "bg-tag-pink-bg text-tag-pink-fg", dot: "bg-tag-pink-dot", solid: "bg-tag-pink-dot text-white" },
  green: { chip: "bg-tag-green-bg text-tag-green-fg", dot: "bg-tag-green-dot", solid: "bg-tag-green-dot text-white" },
  indigo: { chip: "bg-tag-indigo-bg text-tag-indigo-fg", dot: "bg-tag-indigo-dot", solid: "bg-tag-indigo-dot text-white" },
  gray: { chip: "bg-tag-gray-bg text-tag-gray-fg", dot: "bg-tag-gray-dot", solid: "bg-tag-gray-dot text-white" },
};

/** 고민별 색: 트러블=빨강, 모공=보라, 번들거림=파랑, 건조=주황, 붉은기·예민=분홍, 톤=초록, 탄력=남색 */
export const CONCERN_HUE: Record<Concern, Hue> = {
  trouble: "red",
  pore: "violet",
  oil: "blue",
  dry: "orange",
  redness: "pink",
  tone: "green",
  aging: "indigo",
};

/** 피부 상태별 색(고민이 없는 제품용): 번들거림=파랑, 건조=주황, 예민=분홍 */
export const STATE_HUE = { 예민한: "pink", 건조한: "orange", 번들거리는: "blue", "": "gray" } as const;

/** 피부 타입별 색 */
export const SKIN_HUE: Record<"oily" | "dry" | "combo" | "normal" | "sensitive", Hue> = {
  oily: "blue",
  dry: "orange",
  combo: "indigo",
  normal: "gray",
  sensitive: "pink",
};
