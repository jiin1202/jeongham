"use client";
// 얼굴 사진 스캔 단계: 동의 → 찍기/고르기 → 기기에서 줄여서 전송 → 추정 결과 확인 → 진단 이어가기
import { useRef, useState } from "react";
import { ISSUE_TEXT, SIGNAL_LABEL, type ScanResult, type ScanSignals } from "@/lib/scan";
import { skinTypeLabel } from "@/lib/quiz";
import { track } from "@/lib/track";

const LEVEL = ["안 보여요", "조금", "보통", "뚜렷해요"];
const CONF = { low: "낮음", medium: "보통", high: "높음" } as const;

/** 사진을 최대 1024px JPEG로 줄인다(전송량·개인정보 노출 최소화) */
async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = bad;
      i.src = url;
    });
    const s = Math.min(1, 1024 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * s);
    c.height = Math.round(img.height * s);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

type Props = { onDone: (r: ScanResult) => void; onSkip: () => void; mode?: "check" | "rescan"; last?: string };

export default function ScanStep({ onDone, onSkip, mode = "check", last }: Props) {
  const [agree, setAgree] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [res, setRes] = useState<ScanResult | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setErr(null);
    setRes(null);
    if (!f.type.startsWith("image/")) return setErr("사진 파일만 올릴 수 있어요.");
    try {
      setPreview(await shrink(f));
    } catch {
      setErr("사진을 열지 못했어요. 다른 사진으로 해 주세요.");
    }
  };

  const analyze = async () => {
    if (!preview) return;
    setBusy(true);
    setErr(null);
    const t0 = Date.now();
    try {
      const r = await fetch("/api/scan/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image: preview }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setRes(j.result);
      track("scan_done", { ok: j.result.ok, issue: j.result.issue, skin: j.result.skinType, conf: j.result.confidence, ms: Date.now() - t0 });
    } catch (e) {
      setErr((e as Error).message || "사진을 분석하지 못했어요.");
      track("scan_error");
    }
    setBusy(false);
  };

  const retake = () => {
    setPreview(null);
    setRes(null);
    setErr(null);
    input.current?.click();
  };

  const top = res ? (Object.entries(res.signals) as [keyof ScanSignals, number][]).sort((a, b) => b[1] - a[1]) : [];

  return (
    <div className="mt-10">
      <h1 className="text-[28px] font-extrabold leading-snug tracking-[-0.035em] sm:text-[34px]">{mode === "rescan" ? "다시 찍어서 비교할게요" : "사진으로 피부 먼저 볼게요"}</h1>
      <p className="mt-2 text-[15px] leading-7 text-steel">
        {mode === "rescan"
          ? `지난 스캔${last ? `(${last})` : ""}과 같은 특징을 다시 추정해서 무엇이 줄었는지 보여드려요. 사진은 이번에도 저장하지 않아요.`
          : "AI가 사진에서 번들거림·붉은기·트러블 같은 보이는 특징을 추정해서 다음 질문의 답을 미리 골라 둬요. 진단이 아니라 참고값이고, 질문에서 직접 고칠 수 있어요."}
      </p>

      <ul className="mt-5 grid gap-1.5 rounded-2xl bg-fog px-5 py-4 text-[14px] text-steel">
        <li>· 맨얼굴, 정면, 밝은 곳(창가 자연광이 가장 좋아요)</li>
        <li>· 뷰티 필터·보정 앱 말고 기본 카메라</li>
        <li>· 모자·안경은 벗고, 이마가 보이게</li>
        {mode === "rescan" && <li className="font-semibold text-ink">· 처음과 같은 장소·조명·시간대에서 찍어야 비교가 정확해요</li>}
      </ul>

      <label className="mt-5 flex items-start gap-3 rounded-2xl border border-line p-4 text-[14px] leading-6">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-5 w-5 accent-lemon-deep" />
        <span>
          만 14세 이상이고, 사진이 분석을 위해 AI 서비스(OpenAI)로 보내지는 데 동의해요.
          <span className="block text-[13px] text-steel">정함은 사진을 저장하지 않아요. 분석이 끝나면 추정값(피부 타입·특징 점수)만 이 기기에 남아요.</span>
        </span>
      </label>

      <input ref={input} type="file" accept="image/*" capture="user" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} aria-label="얼굴 사진 선택" />

      {!preview ? (
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <button type="button" disabled={!agree} onClick={() => input.current?.click()} className="btn-primary h-14 text-[16px] disabled:opacity-40">사진 찍기·고르기</button>
          <button type="button" onClick={onSkip} className="btn h-14 text-[15px]">{mode === "rescan" ? "다음에 할게요" : "사진 없이 질문으로 할게요"}</button>
        </div>
      ) : (
        <div className="mt-5">
          <div className="flex items-start gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- 기기 안에서만 보는 미리보기 */}
            <img src={preview} alt="찍은 사진 미리보기" className="h-40 w-32 shrink-0 rounded-2xl object-cover" />
            <div className="min-w-0 flex-1">
              {!res && (
                <>
                  <button type="button" onClick={analyze} disabled={busy || !agree} className="btn-primary h-12 w-full text-[15px] disabled:opacity-40">{busy ? "분석하는 중… (10초쯤)" : "이 사진으로 분석"}</button>
                  <button type="button" onClick={retake} disabled={busy} className="btn mt-2 h-11 w-full text-[14px]">다시 찍기</button>
                </>
              )}
              {res && !res.ok && (
                <div role="alert" className="rounded-xl bg-amber-wash px-4 py-3 text-[14px] text-amber">
                  {ISSUE_TEXT[res.issue] || "사진에서 피부가 잘 안 보여요. 다시 찍어 주세요."}
                  <button type="button" onClick={retake} className="btn mt-3 h-10 w-full text-[14px]">다시 찍기</button>
                </div>
              )}
              {res && res.ok && (
                <div className="space-y-1 text-[14px]">
                  <p><span className="text-steel">겉보기 나이대</span> <b>{res.ageRange}</b></p>
                  <p><span className="text-steel">피부 타입 추정</span> <b>{skinTypeLabel[res.skinType]}</b></p>
                  <p><span className="text-steel">추정 확신도</span> <b>{CONF[res.confidence]}</b></p>
                </div>
              )}
            </div>
          </div>

          {res && res.ok && (
            <section className="mt-6" aria-labelledby="scan-h">
              <h2 id="scan-h" className="text-[17px] font-bold">사진에서 보이는 것</h2>
              <ul className="mt-3 space-y-2">
                {top.map(([k, v]) => (
                  <li key={k} className="flex items-center gap-3 text-[14px]">
                    <span className="w-36 shrink-0 text-steel">{SIGNAL_LABEL[k]}</span>
                    <span className="flex flex-1 gap-1" aria-hidden="true">
                      {[1, 2, 3].map((n) => <span key={n} className={`h-2 flex-1 rounded-full ${v >= n ? "bg-lemon-deep" : "bg-fog"}`} />)}
                    </span>
                    <span className="w-16 text-right text-[13px]">{LEVEL[v]}</span>
                  </li>
                ))}
              </ul>
              {res.notes.length > 0 && (
                <ul className="mt-4 space-y-1 rounded-xl bg-fog px-4 py-3 text-[14px]">
                  {res.notes.map((n) => <li key={n}>· {n}</li>)}
                </ul>
              )}
              <p className="mt-3 text-[12.5px] text-mist">조명·각도·면도 직후 여부에 따라 달라질 수 있어요. 진단이 아니라 질문 답을 미리 채우는 참고값이에요.</p>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                <button type="button" onClick={() => onDone(res)} className="btn-primary h-13 py-3.5 text-[16px]">{mode === "rescan" ? "기록하고 변화 보기" : "이 결과로 진단 이어가기"}</button>
                <button type="button" onClick={retake} className="btn h-13 py-3.5 text-[15px]">다시 찍기</button>
              </div>
            </section>
          )}
          {err && <p role="alert" className="mt-4 text-[14px] text-rose">{err}</p>}
        </div>
      )}
    </div>
  );
}
