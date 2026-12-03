"use client";
// 얼굴 사진 스캔 단계: 동의 → 찍기/고르기 → 기기에서 줄여서 전송 → 추정 결과 확인 → 진단 이어가기
import { useEffect, useRef, useState } from "react";
import { ISSUE_TEXT, SIGNAL_LABEL, skinTypeAgreed, toPct, type ScanResult, type ScanSignals } from "@/lib/scan";
import { skinTypeLabel } from "@/lib/quiz";
import ScanSummary from "@/components/ScanSummary";
import { track } from "@/lib/track";

const CONF = { low: "낮음", medium: "보통", high: "높음" } as const;

/** 그림을 최대 1024px JPEG로 줄인다(전송량·개인정보 노출 최소화) */
function shrinkSource(src: CanvasImageSource, w: number, h: number): string {
  const s = Math.min(1, 1024 / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.round(w * s);
  c.height = Math.round(h * s);
  c.getContext("2d")!.drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.85);
}

async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = bad;
      i.src = url;
    });
    return shrinkSource(img, img.width, img.height);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** 보내기 전에 기기에서 밝기·선명도만 대충 검사한다(AI 호출 비용을 아끼고 바로 다시 찍게 하려고). 사진은 어디에도 보내지 않는다 */
async function quality(dataUrl: string): Promise<"ok" | "dark" | "blurry"> {
  const img = await new Promise<HTMLImageElement>((ok, bad) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = bad;
    i.src = dataUrl;
  });
  const W = 160, H = Math.max(1, Math.round((img.height / img.width) * W));
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.drawImage(img, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  const gray = new Float32Array(W * H);
  let sum = 0;
  for (let i = 0; i < W * H; i++) {
    gray[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
    sum += gray[i];
  }
  if (sum / (W * H) < 55) return "dark";
  // 라플라시안 분산이 낮으면 흐린 사진
  let m = 0, m2 = 0, n = 0;
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const l = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - W] - gray[i + W];
      m += l;
      m2 += l * l;
      n++;
    }
  const variance = m2 / n - (m / n) ** 2;
  return variance < 25 ? "blurry" : "ok";
}

type Props = { onDone: (r: ScanResult) => void; onSkip: () => void; mode?: "check" | "rescan"; last?: string };

export default function ScanStep({ onDone, onSkip, mode = "check", last }: Props) {
  const [agree, setAgree] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [res, setRes] = useState<ScanResult | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [cam, setCam] = useState(false);
  const [warn, setWarn] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);

  const stopCam = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCam(false);
  };
  useEffect(() => () => stream.current?.getTracks().forEach((t) => t.stop()), []);
  // 영상 칸이 화면에 생긴 뒤에 카메라를 연결한다(iOS Safari는 muted·playsInline 설정 뒤 재생해야 영상이 나온다)
  useEffect(() => {
    const v = video.current;
    if (!cam || !v || !stream.current) return;
    v.muted = true;
    v.setAttribute("playsinline", "true");
    v.srcObject = stream.current;
    const go = () => v.play().catch(() => setErr("카메라 화면을 띄우지 못했습니다. '취소' 후 '앨범에서 고르기'를 써 주십시오."));
    v.onloadedmetadata = go;
    go();
  }, [cam]);

  const startCam = async () => {
    setErr(null);
    if (!navigator.mediaDevices?.getUserMedia) return setErr("이 브라우저에서는 바로 촬영을 쓸 수 없습니다. 아래 '앨범에서 고르기'를 눌러 주십시오.");
    try {
      const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
      stream.current = st;
      setCam(true);
    } catch {
      setErr("카메라를 켜지 못했습니다. 브라우저 주소창의 카메라 허용을 확인하거나, '앨범에서 고르기'를 눌러 주십시오.");
    }
  };

  const snap = async () => {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    // 미리보기는 거울처럼 보이지만 저장되는 사진은 좌우를 뒤집지 않는다
    const url = shrinkSource(v, v.videoWidth, v.videoHeight);
    stopCam();
    await accept(url);
  };

  const accept = async (url: string) => {
    setPreview(url);
    setWarn(null);
    try {
      const q = await quality(url);
      if (q === "dark") setWarn("사진이 어둡습니다. 창가나 밝은 조명 앞에서 다시 찍으면 더 정확합니다.");
      else if (q === "blurry") setWarn("사진이 조금 흐려 보입니다. 흔들리지 않게 다시 찍으면 더 정확합니다.");
    } catch {}
  };

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setErr(null);
    setRes(null);
    if (!f.type.startsWith("image/")) return setErr("사진 파일만 올릴 수 있습니다.");
    try {
      await accept(await shrink(f));
    } catch {
      setErr("사진을 열지 못했습니다. 다른 사진으로 해 주십시오.");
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
      setErr((e as Error).message || "사진을 분석하지 못했습니다.");
      track("scan_error");
    }
    setBusy(false);
  };

  const retake = () => {
    setPreview(null);
    setRes(null);
    setErr(null);
    setWarn(null);
    startCam();
  };

  const top = res ? (Object.entries(toPct(res.signals, res.v)) as [keyof ScanSignals, number][]).sort((a, b) => b[1] - a[1]) : [];

  return (
    <div className="mt-10">
      <h1 className="h1">{mode === "rescan" ? "내 피부, 다시 찍어 비교합니다" : "내 피부, 사진으로 먼저 봅니다"}</h1>
      <p className="mt-2 text-[15px] leading-7 text-steel">
        {mode === "rescan"
          ? `지난 스캔${last ? `(${last})` : ""}과 같은 특징을 다시 추정해서 무엇이 줄었는지 보여 드립니다. 사진은 이번에도 저장하지 않습니다.`
          : "AI가 번들거림·붉은기·트러블 같은 보이는 특징을 추정해서 다음 질문의 답을 미리 골라 둡니다. 참고값이라 직접 고칠 수 있습니다."}
      </p>

      <div className="mt-6 grid gap-5">
        <figure className="relative mx-auto w-full max-w-[300px] overflow-hidden rounded-[22px] bg-fog">
          {/* eslint-disable-next-line @next/next/no-img-element -- 정적 안내 사진(public) */}
          <img src="/example/scan-guide.webp" alt="이렇게 찍으면 좋은 예시: 밝은 곳에서 정면, 이마가 보이는 맨얼굴" className="aspect-[4/5] w-full object-cover object-[50%_30%]" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-3 pt-10 text-white">
            <span className="block text-[14px] font-bold">이렇게 찍습니다</span>
            <span className="block text-[11.5px] text-white/75">AI로 만든 예시 이미지</span>
          </figcaption>
        </figure>
        <ol className="grid gap-2.5">
          {[
            { t: "세안하고 30분~1시간 뒤", d: "아무것도 바르지 않은 맨얼굴이어야 번들거림이 제대로 보입니다." },
            { t: "정면으로, 밝은 곳에서", d: "창가 자연광이 가장 좋습니다. 얼굴이 한쪽만 어두우면 결과가 흔들립니다." },
            { t: "보정 없이, 이마가 보이게", d: "필터는 끄고 모자·안경은 벗습니다. 앞머리는 머리띠로 올리면 좋습니다." },
          ].map((x, i) => (
            <li key={x.t} className="flex gap-3.5 rounded-2xl border border-line bg-white p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-[14px] font-extrabold text-lemon">{i + 1}</span>
              <span>
                <b className="block text-[15.5px] tracking-[-0.02em]">{x.t}</b>
                <span className="mt-0.5 block text-[13.5px] leading-6 text-steel">{x.d}</span>
              </span>
            </li>
          ))}
          {mode === "rescan" && (
            <li className="rounded-2xl bg-lemon-wash px-4 py-3 text-[14px] font-semibold text-lemon-ink">처음과 같은 장소·조명·시간대에서 찍어야 비교가 정확합니다.</li>
          )}
        </ol>
      </div>

      <label className={`mt-6 flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 text-[14px] leading-6 transition-colors ${agree ? "border-ink bg-fog/60" : "border-line"}`}>
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-ink" />
        <span>
          <b className="font-semibold">만 14세 이상이고, 사진이 분석을 위해 AI 서비스(OpenAI)로 보내지는 데 동의합니다.</b>
          <span className="mt-0.5 block text-[13px] text-steel">정함은 사진을 저장하지 않습니다. 분석이 끝나면 추정값(피부 타입·특징 점수)만 이 기기에 남습니다.</span>
        </span>
      </label>

      <input ref={input} type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} aria-label="얼굴 사진 선택" />

      {cam ? (
        <div className="mt-5">
          <div className="relative mx-auto aspect-[3/4] w-full max-w-[360px] overflow-hidden rounded-2xl bg-ink">
            <video ref={video} playsInline muted className="h-full w-full -scale-x-100 object-cover" aria-label="카메라 미리보기" />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
              <div className="h-[70%] w-[58%] rounded-[50%] border-2 border-dashed border-white/80" />
            </div>
            <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-[13px] text-white drop-shadow">얼굴을 점선 안에 맞추고, 밝은 쪽을 보십시오</p>
          </div>
          <div className="mx-auto mt-3 grid max-w-[360px] grid-cols-2 gap-2.5">
            <button type="button" onClick={snap} className="btn-primary h-13 py-3.5 text-[16px]">촬영</button>
            <button type="button" onClick={stopCam} className="btn h-13 py-3.5 text-[15px]">취소</button>
          </div>
        </div>
      ) : !preview ? (
        <div className="mt-4">
          <div className="grid gap-2.5 sm:grid-cols-[1.4fr_1fr]">
            <button type="button" disabled={!agree} onClick={startCam} className="btn-dark h-14 text-[16px] disabled:opacity-40">바로 촬영하기</button>
            <button type="button" disabled={!agree} onClick={() => input.current?.click()} className="btn h-14 text-[15px] disabled:opacity-40">앨범에서 고르기</button>
          </div>
          {!agree && <p className="mt-2 text-center text-[12.5px] text-mist">위 동의에 체크하면 촬영할 수 있습니다.</p>}
          <button type="button" onClick={onSkip} className="mt-4 block w-full text-center text-[14.5px] font-semibold text-steel underline underline-offset-4 hover:text-ink">{mode === "rescan" ? "다음에 하겠습니다" : "사진 없이 질문으로 하겠습니다"}</button>
        </div>
      ) : (
        <div className="mt-5">
          <div className="flex items-start gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- 기기 안에서만 보는 미리보기 */}
            <img src={preview} alt="찍은 사진 미리보기" className="h-40 w-32 shrink-0 rounded-2xl object-cover" />
            <div className="min-w-0 flex-1">
              {!res && (
                <>
                  {warn && <p role="status" className="mb-2 rounded-xl bg-amber-wash px-3 py-2 text-[13px] text-amber">{warn}</p>}
                  <button type="button" onClick={analyze} disabled={busy || !agree} className="btn-primary h-12 w-full text-[15px] disabled:opacity-40">{busy ? "분석하는 중… (10초쯤)" : "이 사진으로 분석"}</button>
                  <button type="button" onClick={retake} disabled={busy} className="btn mt-2 h-11 w-full text-[14px]">다시 찍기</button>
                </>
              )}
              {res && !res.ok && (
                <div role="alert" className="rounded-xl bg-amber-wash px-4 py-3 text-[14px] text-amber">
                  {ISSUE_TEXT[res.issue] || "사진에서 피부가 잘 안 보입니다. 다시 찍어 주십시오."}
                  <button type="button" onClick={retake} className="btn mt-3 h-10 w-full text-[14px]">다시 찍기</button>
                </div>
              )}
              {res && res.ok && (
                <div className="space-y-1 text-[14px]">
                  <p><span className="text-steel">겉보기 나이대</span> <b>{res.ageRange}</b></p>
                  {skinTypeAgreed(res) && <p><span className="text-steel">피부 타입 추정</span> <b>{skinTypeLabel[res.skinType]}</b></p>}
                  <p><span className="text-steel">추정 확신도</span> <b>{CONF[res.confidence]}</b></p>
                </div>
              )}
            </div>
          </div>

          {res && res.ok && (
            <section className="mt-6" aria-labelledby="scan-h">
              <h2 id="scan-h" className="text-[17px] font-bold">사진에서 보이는 것 <span className="text-[12.5px] font-normal text-mist">(100% = 그 특징이 가장 심한 정도 · AI 추정치, 참고용)</span></h2>
              <ul className="mt-3 space-y-2">
                {top.map(([k, v]) => (
                  <li key={k} className="flex items-center gap-3 text-[14px]">
                    <span className="w-32 shrink-0 text-steel">{SIGNAL_LABEL[k]}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-fog" role="img" aria-label={`${SIGNAL_LABEL[k]} ${v}%`}>
                      <span className="block h-full rounded-full bg-lemon-deep" style={{ width: `${v}%` }} />
                    </span>
                    <span className="w-12 text-right text-[13px]"><b className="tabular-nums">{v}%</b></span>
                  </li>
                ))}
              </ul>
              {res.notes.length > 0 && (
                <ul className="mt-4 space-y-1 rounded-xl bg-fog px-4 py-3 text-[14px]">
                  {res.notes.map((n) => <li key={n}>· {n}</li>)}
                </ul>
              )}
              <ScanSummary signals={res.signals} v={res.v} skinType={res.skinType} agreed={skinTypeAgreed(res)} />
              <p className="mt-3 text-[12.5px] text-mist">얼굴 사진 한 장으로 추정해서, 화질·조명·각도·면도 직후 여부에 따라 정확도가 달라질 수 있습니다. 진단이 아니라 질문 답을 미리 채우는 참고값입니다.</p>
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                <button type="button" onClick={() => onDone(res)} className="btn-primary h-13 py-3.5 text-[16px]">{mode === "rescan" ? "기록하고 변화 보기" : "이 결과로 진단 이어가기"}</button>
                <button type="button" onClick={retake} className="btn h-13 py-3.5 text-[15px]">다시 찍기</button>
              </div>
            </section>
          )}
          {err && <p role="alert" className="mt-4 text-[14px] text-rose">{err}</p>}
        </div>
      )}
      {!preview && !cam && err && <p role="alert" className="mt-4 text-[14px] text-rose">{err}</p>}
    </div>
  );
}
