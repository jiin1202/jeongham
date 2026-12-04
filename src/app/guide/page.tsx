import type { Metadata } from "next";
import GuideBrowser from "./GuideBrowser";
import { guides } from "@/data/guides";

export const metadata: Metadata = { title: "스킨케어 가이드 | 정함", description: "남자 스킨케어 순서, 피부 타입별 관리, 면도 후 관리, 선크림, 트러블 성분, 레티놀 입문까지 근거와 함께 정리했습니다." };

export default function GuideIndex() {
  return (
    <div className="page max-w-[900px] pb-10 pt-8 sm:pt-12">
      <h1 className="h1">스킨케어, 근거 있는 것만 담았습니다</h1>
      <p className="mt-3 max-w-xl text-[17px] leading-7 text-steel">미국피부과학회(AAD)와 식약처 자료를 근거로 꼭 필요한 내용만 짧게 정리한 가이드 {guides.length}편입니다.</p>
      <GuideBrowser />
    </div>
  );
}
