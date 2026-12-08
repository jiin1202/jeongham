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
    <div className="overflow-hidden rounded-[24px] bg-white text-ink" aria-label="추천 예시">
      <div className="flex items-center justify-between gap-3 border-b border-line px-6 pb-3 pt-4 text-[13.5px]">
        <span className="font-bold">실제 엔진이 정한 루틴 예시</span>
        <span className="tabular-nums text-mist">{left}초 뒤 다른 피부</span>
      </div>
      <div className="h-0.5 bg-fog" aria-hidden="true">
        <div className="h-full bg-lemon-deep transition-[width] duration-1000 ease-linear" style={{ width: `${pct}%` }} />
      </div>

      <div key={i} className="hero-swap px-6 pb-6 pt-5">
        <p className="text-[14.5px] font-semibold text-steel">{s.label}</p>
        <p className="mt-1.5 text-[34px] font-extrabold tabular-nums leading-none tracking-[-0.04em]">
          {s.total.toLocaleString()}
          <span className="ml-0.5 text-[22px]">원</span>
        </p>
        <div className="mt-4">{s.list}</div>
      </div>
    </div>
  );
}
