"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { questions, QUICK_KEYS, DETAIL_KEYS, isAsked, type Answers, type MineItem } from "@/lib/quiz";
import { addScan, loadAnswers, saveAnswers } from "@/lib/store";
import { track } from "@/lib/track";
import type { Concern } from "@/lib/model";
import MineStep from "./MineStep";
import ScanStep from "./ScanStep";
import { scanToAnswers, type ScanResult } from "@/lib/scan";

export default function CheckPage() {
  const router = useRouter();
  // 빠른 버전(3문항) → 끝에서 "자세히"를 고르면 자세한 버전(5문항)
  const [phase, setPhase] = useState<"quick" | "detail">("quick");
  const [offer, setOffer] = useState(false);
  const [fromResult, setFromResult] = useState(false);
  const [i, setI] = useState(0);
  const [a, setA] = useState<Answers>({ concerns: [] });
  const [warn, setWarn] = useState("");
  // '지금 몇 개 바르고 있습니까?'에 '안 바릅니다'가 아니면, 다음 질문 전에 지금 제품·순서를 묻는다
  const [mineStage, setMineStage] = useState(false);
  // 시작 방법: 사진 스캔(선택) 또는 바로 질문. ?scan=1이면 스캔부터
  const [start, setStart] = useState<"choose" | "scan" | "quiz">("choose");
  const [prefilled, setPrefilled] = useState(false);
  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    if (sp.get("scan") === "1") setStart("scan");
    // 결과 화면에서 "더 정확하게"로 들어오면 저장된 답에 이어서 자세한 질문만 묻는다
    if (sp.get("detail") === "1") {
      const saved = loadAnswers();
      if (saved) {
        setA(saved);
        setPhase("detail");
        setFromResult(true);
        setStart("quiz");
      }
    }
  }, []);
  const fromScan = (r: ScanResult) => {
    addScan(r);
    setA(scanToAnswers(r, a));
    setPrefilled(true);
    setStart("quiz");
    track("scan_used", { skin: r.skinType });
  };
  const list = questions.filter((x) => (phase === "quick" ? QUICK_KEYS : DETAIL_KEYS).includes(x.key) && isAsked(x.key, a));
  const q = list[i];
  const last = i === list.length - 1;

  useEffect(() => {
    track("start_check");
  }, []);

  useEffect(() => {
    setWarn("");
    window.scrollTo({ top: 0 });
  }, [i, mineStage, start, offer, phase]);

  const finish = (next: Answers) => {
    saveAnswers(next);
    router.push("/result");
  };

  // 마지막 질문 뒤: 빠른 버전이면 "자세히" 선택 화면, 자세한 버전이면 결과
  const afterLast = (next: Answers) => {
    if (phase === "quick") {
      saveAnswers(next);
      setOffer(true);
    } else finish(next);
  };

  const goDetail = () => {
    track("detail_start");
    setPhase("detail");
    setOffer(false);
    setI(0);
  };

  const pickSingle = (value: unknown) => {
    const next = { ...a, [q.key]: value } as Answers;
    if (q.key === "current" && value === "none") delete next.mine;
    setA(next);
    if (q.key === "current" && value !== "none") {
      setTimeout(() => setMineStage(true), 160);
      return;
    }
    if (last) afterLast(next);
    else setTimeout(() => setI((x) => x + 1), 160);
  };

  const afterMine = (items: MineItem[] | null) => {
    const next = { ...a };
    if (items && items.length) next.mine = items;
    else delete next.mine;
    setA(next);
    setMineStage(false);
    if (items) track("mine_entered", { n: items.length });
    if (last) afterLast(next);
    else setI((x) => x + 1);
  };

  const toggleMulti = (value: Concern) => {
    if (q.type !== "multi") return;
    const has = a.concerns.includes(value);
    if (!has && a.concerns.length >= q.max) {
      setWarn(`최대 ${q.max}개까지 고를 수 있습니다. 하나를 빼고 골라 주십시오.`);
      return;
    }
    setWarn("");
    setA({ ...a, concerns: has ? a.concerns.filter((c) => c !== value) : [...a.concerns, value] });
  };

  const nextFromMulti = () => {
    if (a.concerns.length === 0) {
      setWarn("하나 이상 골라 주십시오.");
      return;
    }
    if (last) afterLast(a);
    else setI(i + 1);
  };

  const selected = (v: unknown) =>
    q.type === "multi" ? a.concerns.includes(v as Concern) : (a as Record<string, unknown>)[q.key] === v;

  const back = () => {
    if (start !== "quiz") return start === "scan" ? setStart("choose") : router.push("/");
    if (offer) return setOffer(false);
    if (mineStage) return setMineStage(false);
    if (i > 0) return setI(i - 1);
    if (phase === "detail") return fromResult ? router.push("/result") : (setPhase("quick"), setI(QUICK_KEYS.length - 1), setOffer(true));
    setStart("choose");
  };
  const showBar = start === "quiz" && !offer;

  return (
    <div className="page max-w-[560px] pb-10 pt-6 sm:pt-10">
      <div className="flex items-center justify-between text-[16px]">
        <button type="button" onClick={back} className="-ml-2 rounded-lg px-2 py-1.5 text-steel hover:text-ink">
          ← 이전
        </button>
        {showBar && (
          <span className="tabular-nums text-steel">
            {phase === "detail" && <span className="mr-2 rounded-md bg-ink px-1.5 py-0.5 text-[12.5px] font-bold text-white">자세히</span>}
            <b className="text-ink">{i + 1}</b> / {list.length}
          </span>
        )}
      </div>
      <div className={`${showBar ? "" : "invisible "}mt-3 flex gap-1.5`} role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={list.length}>
        {list.map((x, n) => (
          <div key={x.key} className={`h-1.5 flex-1 rounded-full transition-colors ${n <= i ? "bg-ink" : "bg-fog"}`} />
        ))}
      </div>

      {start === "choose" ? (
        <div className="mt-12">
          <h1 className="h1">내 피부, 먼저 확인합니다</h1>
          <p className="mt-3 text-[17px] text-steel">빠르게 정하고, 더 정확하게 보고 싶으면 마지막에 이어서 답하면 됩니다.</p>
          <div className="mt-8 grid gap-3">
            <button type="button" onClick={() => setStart("scan")} className="rounded-[20px] bg-ink px-6 py-6 text-left text-white transition-transform active:scale-[0.99]">
              <span className="flex items-center justify-between">
                <span className="text-[24px] font-extrabold tracking-[-0.02em]">사진으로 시작</span>
                <span className="rounded-md bg-lemon px-2 py-1 text-[13.5px] font-bold text-ink">추천</span>
              </span>
              <span className="mt-2 block text-[16px] leading-6 text-white/70">사진 한 장 + 질문 3개. 약 30초. 사진은 저장하지 않습니다.</span>
            </button>
            <button type="button" onClick={() => { setStart("quiz"); track("start_quiz_only"); }} className="rounded-[20px] border-2 border-line bg-white px-6 py-6 text-left transition-colors hover:border-ink active:scale-[0.99]">
              <span className="block text-[24px] font-extrabold tracking-[-0.02em]">질문만으로 시작</span>
              <span className="mt-2 block text-[16px] leading-6 text-steel">질문 3개. 약 20초. 사진이 부담스러우면 이쪽입니다.</span>
            </button>
          </div>
        </div>
      ) : start === "scan" ? (
        <ScanStep onDone={fromScan} onSkip={() => setStart("quiz")} />
      ) : offer ? (
        <div className="mt-12">
          <p className="text-[16px] font-bold text-steel">질문 3개 끝</p>
          <h1 className="h1 mt-2">루틴, 정할 준비가 됐습니다</h1>
          <p className="mt-3 text-[17px] leading-7 text-steel">지금 답으로도 충분히 정할 수 있습니다. 예민한 정도, 면도, 쓰는 제품까지 알려주면 더 잘 맞춥니다.</p>
          <div className="mt-8 grid gap-3">
            <button type="button" onClick={() => { track("quick_done"); finish(a); }} className="btn-primary h-14 text-[18px]">바로 결과 보기</button>
            <button type="button" onClick={goDetail} className="rounded-[14px] border-2 border-ink bg-white px-5 py-4 text-left transition-colors hover:bg-fog">
              <span className="block text-[18px] font-bold">더 정확하게 (질문 5~6개 더, 약 40초)</span>
              <span className="mt-1 block text-[15px] text-steel">유분·수분 구분 · 예민도 · 면도 · 지금 쓰는 제품 · 루틴 단계 · 선크림 취향</span>
            </button>
          </div>
        </div>
      ) : mineStage ? (
        <MineStep initial={a.mine ?? []} onDone={(items) => afterMine(items)} onSkip={() => afterMine(null)} />
      ) : (
      <>
      {prefilled && phase === "quick" && i < 2 && (
        <p className="mt-8 rounded-xl bg-fog px-4 py-3 text-[16px]">사진으로 미리 골라 뒀습니다. 맞으면 그대로, 다르면 바꿔 주십시오.</p>
      )}
      <h1 className={`${prefilled && phase === "quick" && i < 2 ? "mt-6" : "mt-10"} text-[35px] font-extrabold leading-[1.2] tracking-[-0.04em] sm:text-[36px]`}>{q.title}</h1>
      {q.sub && <p className="mt-2 text-[17px] text-steel">{q.sub}</p>}

      <div className="mt-8 grid gap-2.5" role={q.type === "multi" ? "group" : "radiogroup"} aria-label={q.title}>
        {q.options.map((o) => {
          const on = selected(o.value);
          return (
            <button
              key={String(o.value)}
              type="button"
              role={q.type === "multi" ? "checkbox" : "radio"}
              aria-checked={on}
              onClick={() => (q.type === "multi" ? toggleMulti(o.value as Concern) : pickSingle(o.value))}
              className={`flex min-h-[64px] w-full items-center justify-between gap-4 rounded-[14px] border-2 px-5 py-4 text-left transition-colors active:scale-[0.99] ${
                on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"
              }`}
            >
              <span>
                <span className="block text-[18px] font-semibold">{o.label}</span>
                {"hint" in o && o.hint && <span className={`mt-0.5 block text-[15px] ${on ? "text-white/70" : "text-steel"}`}>{o.hint}</span>}
              </span>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                  on ? "border-lemon bg-lemon" : "border-line"
                }`}
              >
                {on && (
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M2.5 6.2l2.2 2.2L9.5 3.6" stroke="#1C2430" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {warn && (
        <p role="alert" className="mt-4 text-[16px] font-medium text-rose">
          {warn}
        </p>
      )}

      {q.type === "single" && selected((a as Record<string, unknown>)[q.key]) && (a as Record<string, unknown>)[q.key] !== undefined && (
        <button type="button" onClick={() => pickSingle((a as Record<string, unknown>)[q.key])} className="btn-primary mt-8 w-full">
          이대로 다음
        </button>
      )}

      {q.type === "multi" && (
        <button type="button" onClick={nextFromMulti} className="btn-primary mt-8 w-full">
          {last ? (phase === "quick" ? "다음" : "결과 보기") : `다음 (${a.concerns.length}/${q.max})`}
        </button>
      )}
      </>
      )}
    </div>
  );
}
