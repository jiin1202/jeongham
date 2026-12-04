"use client";
// 피부 스캔, 변화를 기록합니다: 처음이면 스캔, 기록이 있으면 첫 스캔과 비교하고 다시 찍을 수 있다(사진은 저장하지 않음)
import { useEffect, useState } from "react";
import Link from "next/link";
import ScanStep from "../check/ScanStep";
import ScanCompare from "@/components/ScanCompare";
import { addScan, clearScans, loadScans, type ScanRecord } from "@/lib/store";
import { skinTypeLabel } from "@/lib/quiz";
import { track } from "@/lib/track";

export default function ScanPage() {
  const [scans, setScans] = useState<ScanRecord[] | null>(null);
  const [taking, setTaking] = useState(false);
  useEffect(() => setScans(loadScans()), []);
  if (scans === null) return null;
  const last = scans[scans.length - 1];

  return (
    <div className="page max-w-[640px] pb-16 pt-10 sm:pt-14">
      {taking || !scans.length ? (
        <ScanStep
          mode={scans.length ? "rescan" : "check"}
          last={last?.at}
          onDone={(r) => {
            addScan(r);
            const next = loadScans();
            setScans(next);
            setTaking(false);
            track("rescan_done", { n: next.length });
            window.scrollTo({ top: 0 });
          }}
          onSkip={() => (scans.length ? setTaking(false) : (location.href = "/check/"))}
        />
      ) : (
        <>
          <h1 className="h1">피부 스캔, 변화를 기록합니다</h1>
          <p className="mt-2 text-[17px] leading-7 text-steel">사진은 저장하지 않고, AI가 추정한 점수만 이 기기에 남겨 비교합니다. 루틴을 시작한 날과 2주·4주 뒤에 같은 곳에서 찍어 보십시오.</p>
          <div className="mt-8">
            <ScanCompare scans={scans} />
          </div>
          <button type="button" onClick={() => setTaking(true)} className="btn-primary mt-6 h-12 w-full text-[17px]">다시 스캔하기</button>
          <section className="mt-10">
            <h2 className="text-[19.5px] font-bold">지금까지 {scans.length}번</h2>
            <ul className="mt-3 divide-y divide-line border-y border-line text-[16px]">
              {[...scans].reverse().map((s) => (
                <li key={s.at} className="flex justify-between py-3">
                  <span>{s.at}</span>
                  <span className="text-steel">
                    {skinTypeLabel[s.skinType]} 쪽, 확신도 {s.confidence === "high" ? "높음" : s.confidence === "medium" ? "보통" : "낮음"}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex gap-4 text-[15px]">
              <Link href="/me/" className="font-semibold underline underline-offset-4">내 루틴으로</Link>
              <button
                type="button"
                onClick={() => {
                  clearScans();
                  setScans([]);
                }}
                className="text-steel hover:text-rose"
              >
                기록 지우기
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
