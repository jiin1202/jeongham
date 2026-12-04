"use client";
import { useState } from "react";
import { track } from "@/lib/track";

const PRICES = ["월 1,900원이면 쓰겠습니다", "더 싸야 쓰겠습니다", "월 1,900원보다 비싸도 쓰겠습니다", "유료라면 쓰지 않습니다"];

// 결제 없이 관심과 가격 수용 범위만 익명으로 기록합니다(이벤트 plus_interest)
export default function PlusInterest({ features }: { features: string[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [price, setPrice] = useState<string>("");
  const [done, setDone] = useState(false);
  const toggle = (f: string) => setPicked((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f]));
  const submit = () => {
    track("plus_interest", { features: picked, price });
    setDone(true);
  };
  const chip = (on: boolean) => `rounded-xl border-2 px-4 py-3 text-left text-[15px] font-semibold ${on ? "border-ink bg-ink text-white" : "border-line hover:border-ink/40"}`;
  return (
    <section className="mt-12 rounded-2xl bg-fog p-6 sm:p-8" aria-labelledby="plus-q">
      <h2 id="plus-q" className="text-[22px] font-extrabold tracking-[-0.03em] sm:text-[26px]">어떤 기능이 필요한지 알려 주십시오</h2>
      <p className="mt-2 text-[14.5px] leading-6 text-steel">아직 결제할 수 없고, 월 1,900원을 예정하고 있습니다. 여러분의 답으로 무엇을 먼저 만들지 정합니다. 답은 개인을 알 수 없게 기록합니다.</p>
      {done ? (
        <p className="mt-6 rounded-xl bg-white p-5 text-[16px] font-bold" role="status">답을 기록했습니다. 감사합니다. 결제는 진행되지 않았습니다.</p>
      ) : (
        <>
          <p className="mt-6 text-[15px] font-bold">끌리는 기능 (여러 개 선택)</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {features.map((f) => (
              <button key={f} type="button" aria-pressed={picked.includes(f)} onClick={() => toggle(f)} className={chip(picked.includes(f))}>
                {f}
              </button>
            ))}
          </div>
          <p className="mt-6 text-[15px] font-bold">월 1,900원이면 쓰시겠습니까?</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {PRICES.map((p) => (
              <button key={p} type="button" aria-pressed={price === p} onClick={() => setPrice(p)} className={chip(price === p)}>
                {p}
              </button>
            ))}
          </div>
          <button type="button" disabled={!price} onClick={submit} className="btn-dark mt-7 h-14 px-9 text-[16px] disabled:opacity-40">
            답 보내기
          </button>
        </>
      )}
    </section>
  );
}
