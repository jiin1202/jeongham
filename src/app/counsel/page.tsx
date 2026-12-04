"use client";
// 고민 상담: 고민을 고르거나 적으면 에이전트가 상황을 몇 가지 묻고(탭으로 답), 확인한 뒤 맞춤 답을 준다.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ProductThumb from "@/components/ProductThumb";
import AiPhoto from "@/components/AiPhoto";
import { loadAnswers, loadMine, loadSaved, saveCounselNote, today } from "@/lib/store";
import { saveSaved } from "@/lib/sync";
import { track } from "@/lib/track";
import { shrinkFile } from "@/lib/photo";
import type { AnswerProduct, ChatTurn, CounselAnswer, Step } from "@/lib/counsel/types";

const STARTERS = [
  "턱에 트러블이 계속 올라옵니다",
  "면도하고 나면 따갑고 빨개집니다",
  "오후만 되면 얼굴이 번들거립니다",
  "코 블랙헤드가 금방 다시 찹니다",
  "번들거리는데 속은 당깁니다",
  "선크림 바르면 하얗게 뜹니다",
];

type Item = ChatTurn & { options?: string[]; answer?: CounselAnswer; steps?: Step[]; photo?: string };

export default function CounselPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ctxNote, setCtxNote] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoBusy, setPhotoBusy] = useState(false);

  useEffect(() => {
    const a = loadAnswers();
    const s = loadSaved();
    const m = loadMine();
    const parts = [a ? "진단 결과" : "", s?.ids?.length ? "저장한 루틴" : "", m.length || a?.mine?.length ? "지금 쓰는 제품" : ""].filter(Boolean);
    setCtxNote(parts.length ? `${parts.join(", ")}을 참고해서 답합니다.` : "진단을 먼저 하면 내 피부에 맞춰 더 정확하게 답합니다.");
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [items, busy]);

  const send = async (msg: string, photo?: string) => {
    const t = msg.trim();
    if (!t || busy) return;
    const next: Item[] = [...items.map((x) => ({ ...x, options: undefined })), { role: "user", text: t, photo }];
    setItems(next);
    setText("");
    setErr("");
    setBusy(true);
    if (items.length === 0) track("counsel_start", {});
    try {
      const a = loadAnswers();
      const s = loadSaved();
      const mineIds = [...loadMine(), ...((a?.mine ?? []).map((x) => x.id).filter(Boolean) as string[])];
      const r = await fetch("/api/counsel/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ history: next.map(({ role, text }) => ({ role, text })), context: { answers: a ? { ...a, mine: undefined } : null, mineIds, routineIds: s?.ids ?? [] } }),
      });
      const j = await r.json();
      if (j.type === "question") setItems([...next, { role: "agent", text: j.question, options: j.options, steps: j.steps }]);
      else if (j.type === "answer") {
        setItems([...next, { role: "agent", text: j.answer.summary, answer: j.answer, steps: j.steps }]);
        track("counsel_answer", { doctor: j.answer.doctor.needed, products: j.answer.products.length });
      } else setErr(j.message ?? "상담 중 문제가 생겼습니다.");
    } catch {
      setErr("네트워크 오류로 답을 받지 못했습니다. 다시 보내 주십시오.");
    } finally {
      setBusy(false);
    }
  };

  // 고민 부위 사진 보내기: 사진은 AI가 '보이는 것'만 글로 정리하고, 사진 자체는 저장하지 않는다
  const sendPhoto = async (f: File | undefined) => {
    if (!f || busy || photoBusy) return;
    setErr("");
    setPhotoBusy(true);
    try {
      const image = await shrinkFile(f);
      const r = await fetch("/api/counsel/photo/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      if (!j.ok) {
        setErr("사진에서 피부 상태를 읽지 못했습니다. 밝은 곳에서 고민 부위를 가깝게 다시 찍어 주십시오.");
      } else {
        track("counsel_photo", { area: j.area, red: j.redFlag });
        setPhotoBusy(false);
        await send(`사진으로 보여 드립니다. (${j.area}) ${(j.notes as string[]).map((n) => n.replace(/[.]?$/, ".")).join(" ")}${j.redFlag ? " 심하게 번져 보이는 부분이 있습니다." : ""}`, image);
        return;
      }
    } catch (e) {
      setErr((e as Error).message || "사진을 보내지 못했습니다. 다시 시도해 주십시오.");
    }
    setPhotoBusy(false);
  };

  const reset = () => { setItems([]); setErr(""); };
  const askedCount = items.filter((x) => x.role === "agent" && !x.answer).length;
  const hasPhoto = items.some((x) => x.photo);
  const done = items.some((x) => x.answer);

  return (
    <div className="page max-w-[680px] pb-10 pt-10 sm:pt-14">
      <h1 className="h1">피부 고민, 상황부터 듣겠습니다</h1>
      <p className="mt-3 text-[15px] leading-7 text-steel">고민을 고르면 몇 가지만 탭으로 물어보고, 제품 성분까지 확인해서 지금 할 일을 정리해 드립니다. {ctxNote}</p>

      {items.length === 0 && <AiPhoto name="counsel" className="mt-6 aspect-[2/1] rounded-2xl bg-fog" />}
      {items.length === 0 && (
        <div className="mt-6 flex items-center gap-4 rounded-2xl border-2 border-ink bg-lemon p-4 sm:p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-lemon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24"><path d="M4 8h3l1.5-2h7L17 8h3v11H4zM12 16.5a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-extrabold tracking-[-0.02em]">말로 설명하기 어렵다면, 사진으로 보여 주세요</p>
            <p className="mt-0.5 text-[13px] leading-5 text-ink/70">고민 부위를 찍어 보내면 보이는 것을 정리해서 상담에 반영합니다. 사진은 저장하지 않습니다.</p>
          </div>
          <button type="button" onClick={() => fileRef.current?.click()} disabled={photoBusy} className="btn-dark h-11 shrink-0 px-4 text-[14px] disabled:opacity-50">{photoBusy ? "보는 중…" : "사진 보내기"}</button>
        </div>
      )}
      {items.length === 0 && (
        <div className="mt-8">
          <p className="text-[14px] font-semibold">많이 묻는 고민</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {STARTERS.map((s) => (
              <button key={s} type="button" onClick={() => send(s)} className="rounded-2xl border border-line px-4 py-3.5 text-left text-[15px] font-medium hover:border-ink">{s}</button>
            ))}
          </div>
        </div>
      )}

      <ol className={`mt-8 space-y-4 ${items.length ? "rounded-3xl bg-[#DDE6F0] p-4 sm:p-5" : ""}`} aria-live="polite">
        {items.map((it, i) => (
          <li key={i} className={it.role === "user" ? "flex justify-end" : ""}>
            {it.role === "user" ? (
              <div className="flex max-w-[85%] flex-col items-end gap-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- 이 기기에서만 보이는 미리보기 */}
                {it.photo && <img src={it.photo} alt="내가 보낸 고민 부위 사진" className="h-36 w-36 rounded-2xl border-2 border-ink object-cover shadow-md" />}
                <p className="rounded-2xl rounded-br-md bg-ink px-4 py-3 text-[15px] text-white shadow-[0_6px_14px_-8px_rgba(28,36,48,0.6)]">{it.text}</p>
              </div>
            ) : it.answer ? (
              <AnswerCard a={it.answer} steps={it.steps ?? []} />
            ) : (
              <div className="max-w-[90%]">
                <p className="rounded-2xl rounded-bl-md border border-white bg-white px-4 py-3 text-[15px] shadow-[0_6px_14px_-8px_rgba(28,36,48,0.35)]">{it.text}</p>
                {it.options && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {it.options.map((o) => (
                      <button key={o} type="button" disabled={busy} onClick={() => send(o)} className="rounded-full border border-lemon-deep bg-lemon-wash px-3.5 py-2 text-[14px] font-medium hover:bg-lemon disabled:opacity-50">{o}</button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </li>
        ))}
        {(busy || photoBusy) && <li className="text-[14px] font-medium text-steel">{photoBusy ? "사진을 보는 중…" : "상황을 보고 확인하는 중…"}</li>}
      </ol>
      {err && <p role="alert" className="mt-4 text-[14px] font-medium text-rose">{err}</p>}
      <div ref={endRef} />

      <input ref={fileRef} type="file" accept="image/*" className="sr-only" aria-label="고민 부위 사진 고르기" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; sendPhoto(f); }} />
      {!done && items.length > 0 && !hasPhoto && askedCount >= 2 && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-ink bg-lemon px-4 py-3">
          <p className="min-w-0 flex-1 text-[14.5px] font-bold leading-6">대화가 길어졌네요. 사진으로 보여 주시면 더 정확하게 볼 수 있습니다.</p>
          <button type="button" onClick={() => fileRef.current?.click()} disabled={photoBusy} className="btn-dark h-10 px-4 text-[14px] disabled:opacity-50">사진 보내기</button>
        </div>
      )}
      {!done ? (
        <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="mt-4 flex gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy || photoBusy} aria-label="사진으로 고민 보여 주기" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-lemon text-ink hover:bg-lemon-deep disabled:opacity-40">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3v11H4zM12 16.5a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <label htmlFor="counsel-input" className="sr-only">고민이나 답 직접 쓰기</label>
          <input id="counsel-input" value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder={items.length ? "보기에 없으면 직접 써도 됩니다" : "직접 쓰기, 예: 이마에 좁쌀이 많습니다"} className="h-12 min-w-0 flex-1 rounded-2xl border-2 border-line bg-white px-4 text-[15px] outline-none placeholder:text-mist focus:border-ink" />
          <button type="submit" disabled={busy || !text.trim()} className="btn-primary shrink-0 disabled:opacity-40">보내기</button>
        </form>
      ) : (
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" onClick={reset} className="btn-ghost">다른 고민 상담하기</button>
          <Link href="/check" className="btn-primary">내 피부로 루틴 정하기</Link>
        </div>
      )}
      <p className="mt-6 text-[12.5px] leading-5 text-mist">정함 상담은 화장품 사용에 대한 안내입니다. 진단이나 치료를 대신하지 않습니다. 대화 내용과 보낸 사진은 저장하지 않습니다.</p>
    </div>
  );
}

function AnswerCard({ a, steps }: { a: CounselAnswer; steps: Step[] }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="rounded-2xl border border-white bg-white p-5 shadow-[0_8px_20px_-12px_rgba(28,36,48,0.4)]">
      <p className="text-[16px] font-semibold leading-7">{a.summary}</p>
      {a.doctor.needed && (
        <p className="mt-3 rounded-xl bg-rose-wash px-4 py-3 text-[14px] font-medium leading-6 text-rose">진료가 먼저입니다: {a.doctor.why}</p>
      )}
      {a.causes.length > 0 && (
        <section className="mt-4">
          <h3 className="text-[14px] font-bold">이럴 수 있습니다</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[14px] leading-6 text-steel">{a.causes.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
      )}
      <section className="mt-4">
        <h3 className="text-[14px] font-bold">오늘부터 이렇게</h3>
        <ol className="mt-1 list-decimal space-y-1 pl-5 text-[14px] leading-6">{a.doNow.map((x) => <li key={x}>{x}</li>)}</ol>
      </section>
      {a.products.length > 0 && (
        <section className="mt-4">
          <h3 className="text-[14px] font-bold">도움이 될 제품</h3>
          <ul className="mt-2 space-y-2">
            {a.products.map((p) => {
              return (
                <li key={p.id}>
                  <Link href={`/p/${p.id}/`} className="flex items-center gap-3 rounded-xl border border-line p-3 hover:border-ink">
                    <ProductThumb p={p.thumb} size={56} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] text-steel">{p.category}, {p.brand}</span>
                      <span className="block truncate text-[15px] font-semibold">{p.name}</span>
                      <span className="block text-[13px] text-steel">{p.why}</span>
                    </span>
                    <span className="shrink-0 text-[14px] font-bold tabular-nums">{p.price.toLocaleString()}원</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <p className="mt-4 text-[14px] leading-6"><span className="font-bold">언제 다시 보겠습니까</span> <span className="text-steel">{a.watch}</span></p>
      <ApplyToRoutine a={a} />
      {steps.length > 0 && (
        <div className="mt-4 border-t border-line pt-3">
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="text-[13px] font-semibold text-steel hover:text-ink">상담 에이전트가 확인한 과정 {open ? "닫기" : "보기"}</button>
          {open && (
            <ol className="mt-2 space-y-1 text-[13px] text-steel">
              {steps.map((s, i) => <li key={i}>{s.kind === "policy" ? "검사" : s.kind === "tool" ? "도구" : "판단"}: {s.title}{s.detail ? ` (${s.detail})` : ""}</li>)}
            </ol>
          )}
        </div>
      )}
    </article>
  );
}

// 상담 결과를 저장한 루틴에 반영: 고른 제품은 같은 종류를 바꾸거나 더하고, 할 일은 '내 루틴'에 띄운다
function ApplyToRoutine({ a }: { a: CounselAnswer }) {
  const [has, setHas] = useState<boolean | null>(null);
  const [pick, setPick] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const s = loadSaved();
    setHas(!!s?.ids?.length);
    // 진료가 먼저인 경우엔 새 제품을 기본으로 고르지 않는다
    // 같은 제품을 바꾸는 후보가 둘이면 첫 번째만 고른다
    const taken = new Set<string>();
    setPick(Object.fromEntries(a.products.filter((p) => p.fit?.kind !== "have").map((p) => {
      const target = p.fit?.replaces?.id;
      const on = !a.doctor.needed && !(target && taken.has(target));
      if (target) taken.add(target);
      return [p.id, on];
    })));
  }, [a]);

  if (has === null) return null;
  if (!has)
    return (
      <div className="mt-5 rounded-xl bg-fog px-4 py-3 text-[14px]">
        <p className="text-steel">저장한 루틴이 아직 없습니다. 진단하고 루틴을 만들면 상담 내용을 바로 반영할 수 있습니다.</p>
        <Link href="/check/" className="mt-2 inline-block font-semibold underline underline-offset-4">진단하고 루틴 만들기</Link>
      </div>
    );

  const changes = a.products.filter((p) => p.fit && p.fit.kind !== "have");
  const line = (p: AnswerProduct) => (p.fit?.kind === "replace" ? `${p.fit.replaces?.name} → ${p.brand} ${p.name}` : `${p.brand} ${p.name} 더하기`);

  const apply = async () => {
    const s = loadSaved();
    if (!s) return;
    setBusy(true);
    const t = today();
    let ids = [...s.ids];
    const start = { ...s.start };
    let n = 0;
    for (const p of changes) {
      if (!pick[p.id]) continue;
      if (p.fit?.kind === "replace" && p.fit.replaces) {
        ids = ids.filter((x) => x !== p.fit!.replaces!.id);
        delete start[p.fit.replaces.id];
      }
      if (!ids.includes(p.id)) ids.push(p.id);
      start[p.id] = t;
      n++;
    }
    await saveSaved({ ...s, ids, start });
    saveCounselNote({ at: t, summary: a.summary, doNow: a.doNow, watch: a.watch, doctor: a.doctor.needed ? a.doctor.why : undefined });
    track("counsel_apply", { products: n, doctor: a.doctor.needed });
    setBusy(false);
    setDone(true);
  };

  return (
    <section className="mt-5 rounded-xl border border-lemon-deep/60 bg-lemon-wash px-4 py-4 text-[14px]" aria-labelledby="apply-h">
      <h3 id="apply-h" className="font-bold">내 루틴에 반영하기</h3>
      {done ? (
        <p className="mt-2" role="status">
          반영했습니다. 할 일은 내 루틴 화면 위에 보입니다. 제품을 바꿨다면 캘린더 알림도 다시 넣어 주십시오.{" "}
          <Link href="/me/" className="font-semibold underline underline-offset-4">내 루틴 보기</Link>
        </p>
      ) : (
        <>
          <ul className="mt-2 space-y-1.5">
            <li className="text-steel">오늘부터 할 일 {a.doNow.length}개를 내 루틴 화면에 띄웁니다.</li>
            {changes.map((p) => (
              <li key={p.id}>
                <label className="flex items-start gap-2">
                  <input type="checkbox" checked={!!pick[p.id]} onChange={(e) => {
                    const next = { ...pick, [p.id]: e.target.checked };
                    // 같은 제품을 바꾸는 후보는 하나만 고를 수 있다
                    if (e.target.checked && p.fit?.replaces) for (const o of changes) if (o.id !== p.id && o.fit?.replaces?.id === p.fit.replaces.id) next[o.id] = false;
                    setPick(next);
                  }} className="mt-1 h-4 w-4 accent-ink" />
                  <span>{line(p)}</span>
                </label>
              </li>
            ))}
            {a.products.filter((p) => p.fit?.kind === "have").map((p) => (
              <li key={p.id} className="text-steel">{p.brand} {p.name}은(는) 이미 루틴에 있습니다.</li>
            ))}
          </ul>
          {a.doctor.needed && changes.length > 0 && <p className="mt-2 text-[13px] text-rose">진료를 먼저 받고, 새 제품은 그다음에 더하는 걸 권합니다.</p>}
          <button type="button" onClick={apply} disabled={busy} className="btn-primary mt-3 h-10 px-4 text-[14px] disabled:opacity-50">이 내용으로 내 루틴 업데이트</button>
        </>
      )}
    </section>
  );
}
