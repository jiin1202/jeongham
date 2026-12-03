"use client";
// 첫 스캔 vs 최근 스캔: 특징별로 줄었는지/그대로인지/늘었는지. 사진 없이 점수만 비교한다.
import Link from "next/link";
import { CHANGE_PCT, SIGNAL_LABEL, compareScans, overallScore } from "@/lib/scan";
import type { ScanRecord } from "@/lib/store";
import { skinTypeLabel } from "@/lib/quiz";

const DAY = 86400000;

export default function ScanCompare({ scans, compact }: { scans: ScanRecord[]; compact?: boolean }) {
  if (!scans.length) return null;
  const first = scans[0], last = scans[scans.length - 1];
  const days = Math.round((new Date(last.at).getTime() - new Date(first.at).getTime()) / DAY);
  const sinceLast = Math.round((Date.now() - new Date(last.at).getTime()) / DAY);

  if (scans.length === 1) {
    return (
      <div className="rounded-2xl border border-line p-5">
        <p className="text-[15px] font-bold">피부 스캔</p>
        <p className="mt-1 text-[14px] text-steel">{first.at}에 첫 스캔을 했습니다({skinTypeLabel[first.skinType]} 쪽).{sinceLast >= 13 ? " 2주가 지났습니다. 다시 찍어서 변화를 볼 때입니다." : ` 2주쯤 뒤(${14 - sinceLast}일 뒤) 다시 찍으면 무엇이 줄었는지 비교해 드립니다.`}</p>
        <Link href="/scan/" className={`${sinceLast >= 13 ? "btn-primary" : "btn"} mt-3 h-10 px-4 text-[14px]`}>{sinceLast >= 13 ? "다시 스캔하기" : "스캔 기록 보기"}</Link>
      </div>
    );
  }

  const d = compareScans(first, last);
  const better = d.filter((x) => x.diff <= -CHANGE_PCT), worse = d.filter((x) => x.diff >= CHANGE_PCT);
  return (
    <div className="rounded-2xl border border-line p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[15px] font-bold">피부 스캔 비교 <span className="font-normal text-steel">{first.at} → {last.at} ({days}일)</span></p>
        <Link href="/scan/" className="text-[13px] font-semibold underline underline-offset-4">다시 스캔</Link>
      </div>
      <p className="mt-2 text-[15px]">
        {better.length ? <>줄어든 것 <b className="text-lemon-ink">{better.map((x) => SIGNAL_LABEL[x.key]).join(", ")}</b></> : "뚜렷하게 줄어든 건 아직 없습니다"}
        {worse.length > 0 && <>, 늘어난 것 <b className="text-amber">{worse.map((x) => SIGNAL_LABEL[x.key]).join(", ")}</b></>}
      </p>
      <p className="mt-2 text-[14px] text-steel">
        종합 피부 점수 <b className="tabular-nums text-ink">{overallScore(first.signals, first.v)}</b> → <b className="tabular-nums text-ink">{overallScore(last.signals, last.v)}</b>
      </p>
      {!compact && (
        <ul className="mt-4 space-y-2">
          {d.map((x) => (
            <li key={x.key} className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-3 text-[14px]">
              <span className="text-steel">{SIGNAL_LABEL[x.key]}</span>
              <span className="tabular-nums text-mist">{x.from}%</span>
              <span aria-hidden="true">→</span>
              <span className={`w-24 font-semibold tabular-nums ${x.diff <= -CHANGE_PCT ? "text-lemon-ink" : x.diff >= CHANGE_PCT ? "text-amber" : "text-steel"}`}>
                {x.to}% {x.diff <= -CHANGE_PCT ? `↓${-x.diff}` : x.diff >= CHANGE_PCT ? `↑${x.diff}` : ""}
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-[12.5px] text-mist">AI 추정 점수 비교입니다. 조명·면도 직후 여부에 따라 10%p쯤은 오르내릴 수 있어서(그래서 10%p 이상 차이만 변했다고 봅니다), 2번 이상 같은 방향으로 바뀔 때 믿을 만합니다.</p>
    </div>
  );
}
