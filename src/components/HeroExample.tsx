"use client";
import { useEffect, useState, type ReactNode } from "react";

export type HeroSlide = { label: string; total: number; list: ReactNode };

const PERIOD_MS = 90_000; // 90초마다 다음 예시로 바뀝니다(1~2분 기준)

// 시계 기준으로 예시를 고릅니다. 누가 언제 열어도 같은 시각엔 같은 예시가 보입니다.
const slot = (n: number) => Math.floor(Date.now() / PERIOD_MS) % n;

export default function HeroExample({ slides }: { slides: HeroSlide[] }) {
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(PERIOD_MS / 1000);

  useEffect(() => {
    const tick = () => {
      setI(slot(slides.length));
      setLeft(Math.ceil((PERIOD_MS - (Date.now() % PERIOD_MS)) / 1000));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [slides.length]);

  const s = slides[i];
  const pct = Math.round(((PERIOD_MS / 1000 - left) / (PERIOD_MS / 1000)) * 100);

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-white text-ink shadow-[0_28px_70px_-18px_rgba(0,0,0,0.6)]" aria-label="추천 예시">
      <div className="flex items-center justify-between bg-lemon px-6 py-3 text-[12.5px] font-bold">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 animate-pulse rounded-full bg-ink" aria-hidden="true" />
          실제 엔진이 정한 루틴 예시
        </span>
        <span className="tabular-nums text-ink/70">{left}초 뒤 다른 피부로 바뀝니다</span>
      </div>
      <div className="h-1 bg-lemon/40" aria-hidden="true">
        <div className="h-full bg-ink transition-[width] duration-1000 ease-linear" style={{ width: `${pct}%` }} />
      </div>

      <div key={i} className="hero-swap p-6 sm:p-7">
        <p className="text-[13px] font-bold text-steel">{s.label}</p>
        <div className="mt-1 flex items-end justify-between gap-4">
          <p className="text-[34px] font-extrabold tabular-nums leading-none tracking-[-0.04em]">{s.total.toLocaleString()}원</p>
          <span className="rounded-full bg-fog px-3 py-1 text-[12px] font-bold text-steel">구매 순서대로</span>
        </div>
        <div className="mt-5">{s.list}</div>
      </div>
    </div>
  );
}
