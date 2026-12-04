"use client";
// 로컬 저장을 기본으로 쓰고, 로그인하면 Supabase와 양방향 동기화
import { supabase } from "./supabase";
import {
  loadFeedback,
  loadFitMarks,
  loadProfile,
  saveProfileLocal,
  type Profile,
  loadScans,
  loadWish,
  saveFitMarks,
  saveScansLocal,
  saveWish,
  type FitMark,
  type ScanRecord,
  loadLogs,
  loadSaved,
  saveFeedbackLocal,
  saveLogsLocal,
  saveSavedLocal,
  clearSavedLocal,
  anonId,
  type Feedback,
  type Review,
  type Saved,
  type SkinLog,
} from "./store";
import { skinTypeOf, type Answers } from "./quiz";

async function uid() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export async function saveSaved(s: Saved) {
  saveSavedLocal(s);
  const u = await uid();
  if (!u || !supabase) return;
  await supabase.from("routines").upsert({ user_id: u, answers: s.answers, ids: s.ids, start: s.start, goal: s.goal ?? null, updated_at: new Date().toISOString() });
  const rows = Object.entries(s.checks).map(([day, c]) => ({ user_id: u, day, am: !!c.am, pm: !!c.pm }));
  if (rows.length) await supabase.from("checks").upsert(rows.slice(-60));
}

export async function clearSaved() {
  clearSavedLocal();
  const u = await uid();
  if (u && supabase) await supabase.from("routines").delete().eq("user_id", u);
}

export async function saveLog(log: SkinLog, photoFile?: Blob) {
  const logs = loadLogs().filter((l) => l.day !== log.day);
  const u = await uid();
  if (u && supabase && photoFile) {
    const path = `${u}/${log.day}-${Date.now()}.jpg`;
    const { error } = await supabase.storage.from("skin").upload(path, photoFile, { contentType: "image/jpeg", upsert: true });
    if (!error) log = { ...log, photo: path };
  }
  logs.push(log);
  logs.sort((a, b) => a.day.localeCompare(b.day));
  const ok = saveLogsLocal(logs);
  if (u && supabase) {
    await supabase.from("skin_logs").delete().eq("user_id", u).eq("day", log.day);
    await supabase.from("skin_logs").insert({ user_id: u, day: log.day, overall: log.overall, trouble: log.trouble, oil: log.oil, dry: log.dry, irritation: log.irritation ?? null, note: log.note ?? null, photo_path: log.photo?.startsWith("data:") ? null : log.photo ?? null });
  }
  return ok;
}

export async function photoUrl(path: string) {
  if (path.startsWith("data:")) return path;
  if (!supabase) return null;
  const { data } = await supabase.storage.from("skin").createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}

export async function saveFeedback(f: Feedback) {
  saveFeedbackLocal(f);
  const u = await uid();
  if (!u || !supabase) return;
  const rows = Object.entries(f).map(([product_id, v]) => ({ user_id: u, product_id, rating: v.rating, comment: v.comment ?? null }));
  if (rows.length) await supabase.from("feedback").upsert(rows, { onConflict: "user_id,product_id" });
}

// 로그인 직후: 클라우드에 있으면 로컬로, 없으면 로컬 기록을 올림
export async function pullFromCloud(u: string) {
  if (!supabase) return;
  const { data: r } = await supabase.from("routines").select("*").eq("user_id", u).maybeSingle();
  const local = loadSaved();
  if (r) {
    const { data: ch } = await supabase.from("checks").select("day,am,pm").eq("user_id", u).gte("day", new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10));
    const checks: Saved["checks"] = { ...(local?.checks ?? {}) };
    (ch ?? []).forEach((c: { day: string; am: boolean; pm: boolean }) => (checks[c.day] = { am: c.am || checks[c.day]?.am, pm: c.pm || checks[c.day]?.pm }));
    saveSavedLocal({ answers: r.answers, ids: r.ids, start: r.start, checks, goal: r.goal ?? local?.goal });
  } else if (local) {
    await saveSaved(local);
  }
  const { data: logs } = await supabase.from("skin_logs").select("*").eq("user_id", u).order("day");
  if (logs?.length) {
    const merged = new Map(loadLogs().map((l) => [l.day, l]));
    logs.forEach((l: { day: string; overall: number; trouble: number; oil: number; dry: number; irritation: number | null; note: string | null; photo_path: string | null }) =>
      merged.set(l.day, { day: l.day, overall: l.overall, trouble: l.trouble, oil: l.oil, dry: l.dry, irritation: l.irritation ?? undefined, note: l.note ?? undefined, photo: l.photo_path ?? merged.get(l.day)?.photo })
    );
    saveLogsLocal(Array.from(merged.values()).sort((a, b) => a.day.localeCompare(b.day)));
  }
  await pullMySkin(u);
  const { data: fb } = await supabase.from("feedback").select("product_id,rating,comment").eq("user_id", u);
  if (fb?.length) {
    const f = loadFeedback();
    fb.forEach((x: { product_id: string; rating: number; comment: string | null }) => (f[x.product_id] = { rating: x.rating, comment: x.comment ?? undefined }));
    saveFeedbackLocal(f);
  }
}

// ── 내 피부 기록(맞음/안 맞음, 찜, 스캔 추정값): 로그인하면 기기 사이에 이어진다 ──
// 테이블이 아직 없으면(마이그레이션 전) 조용히 건너뛰고 이 기기에만 저장한다.
async function pullMySkin(u: string) {
  if (!supabase) return;
  const fm = await supabase.from("fit_marks").select("product_id,mark").eq("user_id", u);
  if (!fm.error) {
    const local = loadFitMarks();
    const cloud: Record<string, FitMark> = {};
    (fm.data ?? []).forEach((x: { product_id: string; mark: FitMark }) => (cloud[x.product_id] = x.mark));
    const merged = { ...local, ...cloud };
    if (JSON.stringify(merged) !== JSON.stringify(local)) saveFitMarks(merged);
    const up = Object.entries(local).filter(([id]) => !cloud[id]).map(([product_id, mark]) => ({ user_id: u, product_id, mark }));
    if (up.length) await supabase.from("fit_marks").upsert(up);
  }
  // 프로필: 더 나중에 고친 쪽이 이긴다
  const pr = await supabase.from("profiles").select("nickname,bio,age,skin_type,worries,avatar,updated_at").eq("id", u).maybeSingle();
  if (!pr.error) {
    const local = loadProfile();
    const c = pr.data as { nickname: string | null; bio: string | null; age: string | null; skin_type: string | null; worries: string[] | null; avatar: string | null; updated_at: string | null } | null;
    const cloudAt = c?.updated_at ?? "";
    if (c && cloudAt > (local.updatedAt ?? "")) {
      saveProfileLocal({ nickname: c.nickname ?? undefined, bio: c.bio ?? undefined, age: c.age ?? undefined, skinType: (c.skin_type as Profile["skinType"]) ?? undefined, worries: (c.worries as Profile["worries"]) ?? undefined, avatar: c.avatar ?? undefined, updatedAt: cloudAt });
    } else if (local.updatedAt && local.updatedAt > cloudAt) {
      await supabase.from("profiles").upsert(profileRow(u, local));
    }
  }
  const wl = await supabase.from("wishlist").select("product_id,created_at").eq("user_id", u).order("created_at", { ascending: false });
  if (!wl.error) {
    const local = loadWish();
    const cloud = (wl.data ?? []).map((x: { product_id: string }) => x.product_id);
    const merged = [...local, ...cloud.filter((id) => !local.includes(id))];
    if (merged.length !== local.length) saveWish(merged);
    const up = local.filter((id) => !cloud.includes(id)).map((product_id) => ({ user_id: u, product_id }));
    if (up.length) await supabase.from("wishlist").upsert(up);
  }
  const sc = await supabase.from("scans").select("at,data").eq("user_id", u).order("at");
  if (!sc.error) {
    const local = loadScans();
    const byAt = new Map<string, ScanRecord>(local.map((x) => [x.at, x]));
    const cloudAt = new Set<string>();
    (sc.data ?? []).forEach((x: { at: string; data: Omit<ScanRecord, "at"> }) => {
      cloudAt.add(x.at);
      if (!byAt.has(x.at)) byAt.set(x.at, { ...x.data, at: x.at });
    });
    const mergedList = Array.from(byAt.values()).sort((a, b) => a.at.localeCompare(b.at));
    if (mergedList.length !== local.length) saveScansLocal(mergedList);
    const up = local.filter((x) => !cloudAt.has(x.at)).map(({ at, ...data }) => ({ user_id: u, at, data }));
    if (up.length) await supabase.from("scans").upsert(up);
  }
}

const profileRow = (u: string, p: Profile) => ({ id: u, nickname: p.nickname ?? null, bio: p.bio ?? null, age: p.age ?? null, skin_type: p.skinType ?? null, worries: p.worries ?? null, avatar: p.avatar ?? null, updated_at: p.updatedAt ?? new Date().toISOString() });

/** 이 기기의 변화(추가·삭제)를 클라우드에 반영한다. 로그인했을 때만 부른다 */
export async function pushMySkin(u: string, prev: MySkin, next: MySkin) {
  if (!supabase) return;
  const db = supabase;
  // 프로필
  if (JSON.stringify(prev.profile) !== JSON.stringify(next.profile) && next.profile.updatedAt) await db.from("profiles").upsert(profileRow(u, next.profile));
  // 맞음/안 맞음
  const fmUp = Object.entries(next.marks).filter(([id, m]) => prev.marks[id] !== m).map(([product_id, mark]) => ({ user_id: u, product_id, mark, updated_at: new Date().toISOString() }));
  const fmDel = Object.keys(prev.marks).filter((id) => !next.marks[id]);
  if (fmUp.length) await db.from("fit_marks").upsert(fmUp);
  if (fmDel.length) await db.from("fit_marks").delete().eq("user_id", u).in("product_id", fmDel);
  // 찜
  const wUp = next.wish.filter((id) => !prev.wish.includes(id)).map((product_id) => ({ user_id: u, product_id }));
  const wDel = prev.wish.filter((id) => !next.wish.includes(id));
  if (wUp.length) await db.from("wishlist").upsert(wUp);
  if (wDel.length) await db.from("wishlist").delete().eq("user_id", u).in("product_id", wDel);
  // 스캔 추정값
  const prevAt = new Map(prev.scans.map((x) => [x.at, JSON.stringify(x)]));
  const sUp = next.scans.filter((x) => prevAt.get(x.at) !== JSON.stringify(x)).map(({ at, ...data }) => ({ user_id: u, at, data, updated_at: new Date().toISOString() }));
  const sDel = prev.scans.filter((x) => !next.scans.some((y) => y.at === x.at)).map((x) => x.at);
  if (sUp.length) await db.from("scans").upsert(sUp);
  if (sDel.length) await db.from("scans").delete().eq("user_id", u).in("at", sDel);
}
export type MySkin = { marks: Record<string, FitMark>; wish: string[]; scans: ScanRecord[]; profile: Profile };
export const snapshotMySkin = (): MySkin => ({ marks: loadFitMarks(), wish: loadWish(), scans: loadScans(), profile: loadProfile() });

export async function fetchRatings() {
  if (!supabase) return {};
  const { data } = await supabase.rpc("product_ratings");
  const out: Record<string, { avg: number; n: number }> = {};
  (data ?? []).forEach((r: { product_id: string; avg: number; n: number }) => (out[r.product_id] = { avg: Number(r.avg), n: Number(r.n) }));
  return out;
}

/** 4주 후기를 같은 조건 집계로 보낸다(로그인 없이도 익명 ID로). 클라우드가 없으면 false */
export async function submitReview(productId: string, a: Answers, r: Review, daysUsed: number) {
  if (!supabase || !r.change || r.again === undefined) return false;
  const { error } = await supabase.rpc("submit_review", {
    p_anon: anonId(), p_product: productId, p_skin: skinTypeOf(a), p_concern: a.concerns[0] ?? null,
    p_sensitive: a.sensitive ?? null, p_shave: a.shave ?? null, p_days: daysUsed,
    p_rating: r.rating, p_change: r.change, p_again: r.again,
  });
  return !error;
}

export type PeerRow = { skin_type: string; n: number; avg_rating: number; better_pct: number; again_pct: number };
export async function fetchPeer(productId: string): Promise<PeerRow[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("peer_results", { p_product: productId });
  if (error) return null;
  return (data ?? []).map((x: PeerRow) => ({ ...x, n: Number(x.n), avg_rating: Number(x.avg_rating) }));
}

/** 코치 에이전트 실행 기록(클라우드가 있을 때만). 반환: 실행 ID */
export async function logCoachRun(mode: string, signals: unknown, steps: unknown, actions: unknown): Promise<number | undefined> {
  if (!supabase) return undefined;
  const { data, error } = await supabase.rpc("log_coach_run", { p_anon: anonId(), p_mode: mode, p_signals: signals, p_steps: steps, p_actions: actions });
  return error ? undefined : (data as number);
}
export async function logCoachOutcome(id: number | undefined, outcome: unknown) {
  if (!supabase || !id) return;
  await supabase.rpc("coach_outcome", { p_anon: anonId(), p_id: id, p_outcome: outcome });
}

// ── 써본 사람 장단점(익명 태그 + 한 줄) ──
export const NOTE_PROS = ["촉촉합니다", "끈적임 없습니다", "순합니다", "향이 거의 없습니다", "흡수가 빠릅니다", "가성비 좋습니다", "면도 후에도 괜찮습니다", "백탁 없습니다"] as const;
export const NOTE_CONS = ["끈적입니다", "건조합니다", "따가웠습니다", "향이 십시오", "하얗게 뜹니다", "트러블이 났습니다", "비쌉니다", "눈이 시립니다"] as const;
export type NoteSummary = { n: number; pros: Record<string, number>; cons: Record<string, number>; recent: { comment: string; skin_type: string | null; used: string; d: string }[] };
export async function fetchNotes(productId: string): Promise<NoteSummary | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("product_notes_summary", { p_product: productId });
  return error ? null : (data as NoteSummary);
}
export async function submitNote(productId: string, v: { skin: string | null; used: string; pros: string[]; cons: string[]; comment: string }) {
  if (!supabase) return "지금은 의견을 남길 수 없습니다.";
  const { error } = await supabase.rpc("submit_note", { p_anon: anonId(), p_product: productId, p_skin: v.skin ?? "", p_used: v.used, p_pros: v.pros, p_cons: v.cons, p_comment: v.comment });
  return error ? "저장하지 못했습니다. 잠시 뒤 다시 시도해 주십시오." : null;
}
