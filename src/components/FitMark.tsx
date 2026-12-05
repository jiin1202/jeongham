"use client";
// 써 본 제품이 나와 맞았는지 기록합니다(이 기기에만 저장). 제품 목록의 '나와 맞는/안 맞는 제품'이 이 기록을 씁니다.
import { useEffect, useState } from "react";
import { loadFitMarks, saveFitMarks, type FitMark } from "@/lib/store";

export function useFitMarks() {
  const [marks, setMarks] = useState<Record<string, FitMark>>({});
  useEffect(() => {
    const sync = () => setMarks(loadFitMarks());
    sync();
    window.addEventListener("jh-store", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("jh-store", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const set = (id: string, m: FitMark | null) => {
    const next = { ...loadFitMarks() };
    if (m) next[id] = m;
    else delete next[id];
    saveFitMarks(next);
  };
  return { marks, set };
}

export default function FitMarkButtons({ id }: { id: string }) {
  const { marks, set } = useFitMarks();
  const cur = marks[id];
  const base = "flex h-11 min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-xl border-2 px-1 text-[15px] font-bold transition-colors";
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <p className="text-[16px] font-extrabold">
        써 본 적 있나요? <span className="ml-1 rounded-full bg-lemon px-2 py-0.5 align-middle text-[12.5px] font-extrabold">내 기록</span>
      </p>
      <p className="mt-0.5 text-[14px] text-steel">기록해 두면 제품 목록의 &lsquo;나와 맞는 제품·안 맞는 제품&rsquo;에 모이고, 새 제품을 볼 때 참고합니다.</p>
      <div className="mt-3 flex gap-2">
        <button type="button" aria-pressed={cur === "good"} onClick={() => set(id, cur === "good" ? null : "good")} className={`${base} ${cur === "good" ? "border-tag-green-dot bg-tag-green-dot text-white" : "border-line hover:border-tag-green-dot"}`}>
          <span aria-hidden="true">👍</span> 나와 맞아요
        </button>
        <button type="button" aria-pressed={cur === "bad"} onClick={() => set(id, cur === "bad" ? null : "bad")} className={`${base} ${cur === "bad" ? "border-tag-red-dot bg-tag-red-dot text-white" : "border-line hover:border-tag-red-dot"}`}>
          <span aria-hidden="true">👎</span> 안 맞아요
        </button>
      </div>
    </div>
  );
}
