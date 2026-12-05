"use client";
// 화면 아래 비교함 바: 담은 제품이 있으면 어디서든 보인다.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLists } from "./PickButtons";
import { COMPARE_MAX, saveCompare } from "@/lib/store";

export default function CompareBar() {
  const { cmp } = useLists();
  const path = usePathname();
  const [show, setShow] = useState(true);
  // 담거나 다른 화면으로 가면 잠깐 보여 주고, 몇 초 뒤 자연스럽게 사라진다(영구 고정하지 않는다)
  useEffect(() => {
    setShow(true);
    const t = setTimeout(() => setShow(false), 10000);
    return () => clearTimeout(t);
  }, [cmp.length, path]);
  if (!cmp.length || path?.startsWith("/compare") || !show) return null;
  return (
    <>
    {/* 바가 마지막 내용을 가리지 않게 같은 높이만큼 비워 둔다 */}
    <div aria-hidden="true" className="h-20" />
    <div className="fixed inset-x-0 bottom-3 z-40 px-3">
      <div className="mx-auto flex max-w-[640px] items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-[0_12px_40px_-12px_rgba(0,0,0,0.5)]">
        <p className="min-w-0 flex-1 truncate text-[15px]">
          비교함에 {cmp.length}개 담았어요{cmp.length < COMPARE_MAX ? ` (최대 ${COMPARE_MAX}개)` : ""}
        </p>
        <button type="button" onClick={() => saveCompare([])} className="shrink-0 text-[14px] text-white/70 hover:text-white">비우기</button>
        <Link href="/compare/" className="shrink-0 rounded-xl bg-lemon px-3.5 py-2 text-[15px] font-bold text-ink">{cmp.length < 2 ? "하나 더 담기" : "비교하기"}</Link>
      </div>
    </div>
    </>
  );
}
