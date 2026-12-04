"use client";
import type { Answers } from "./quiz";

export type Saved = {
  answers: Answers;
  ids: string[];
  start: Record<string, string>;
  checks: Record<string, { am?: boolean; pm?: boolean }>;
  /** 4주 플랜의 목표일(면접·발표 등). 없으면 루틴 시작일 기준 4주 */
  goal?: { date: string; label: string };
  /** 코치 에이전트 제안으로 잠시 쉬는 제품: id → 다시 쓰는 날 */
  paused?: Record<string, string>;
};

export type SkinLog = {
  day: string;
  overall: number; // 1~5
  trouble: number; // 0~4 (없음, 약간, 보통, 꽤 심함, 심함)
  oil: number;
  dry: number;
  /** 따가움·붉어짐 0~4 (코치 에이전트가 자극 신호로 사용) */
  irritation?: number;
  note?: string;
  photo?: string; // 로컬: dataURL, 클라우드: storage 경로
};

export type Review = {
  rating: number;
  comment?: string;
  /** 4주 후기: 고민 변화와 재구매 의향 */
  change?: "better" | "same" | "worse";
  again?: boolean;
  /** 같은 조건 집계로 보낸 날 */
  sent?: string;
  /** 집계 서버에 실제로 들어갔는지 */
  synced?: boolean;
};
export type Feedback = Record<string, Review>;

const K = { ans: "jh.answers", saved: "jh.saved", mine: "jh.mine", logs: "jh.logs", fb: "jh.feedback", anon: "jh.anon", events: "jh.events", diag: "jh.diag" };

function read<T>(k: string): T | null {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}
function write(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    window.dispatchEvent(new Event("jh-store"));
    return true;
  } catch {
    return false;
  }
}

export const today = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const loadAnswers = () => read<Answers>(K.ans);
export const saveAnswers = (a: Answers) => write(K.ans, a);

export const loadSaved = () => read<Saved>(K.saved);
export const saveSavedLocal = (s: Saved) => write(K.saved, s);
export const clearSavedLocal = () => {
  try {
    localStorage.removeItem(K.saved);
  } catch {}
};

export const loadMine = () => read<string[]>(K.mine) ?? [];
export const saveMine = (ids: string[]) => write(K.mine, ids);

// 예전 기록은 0~3단계(3 = 심함)였다. 5단계(0~4, 4 = 심함)로 바뀌면서 한 번만 3을 4로 옮긴다
const LV = "jh.logs.v2";
export function loadLogs(): SkinLog[] {
  const l = read<SkinLog[]>(K.logs) ?? [];
  if (typeof window === "undefined" || window.localStorage.getItem(LV)) return l;
  const up = (x?: number) => (x === 3 ? 4 : x);
  const m = l.map((x) => ({ ...x, trouble: up(x.trouble)!, oil: up(x.oil)!, dry: up(x.dry)!, irritation: up(x.irritation) }));
  write(K.logs, m);
  window.localStorage.setItem(LV, "1");
  return m;
}
export const saveLogsLocal = (l: SkinLog[]) => write(K.logs, l);

export const loadFeedback = () => read<Feedback>(K.fb) ?? {};
export const saveFeedbackLocal = (f: Feedback) => write(K.fb, f);

export function anonId() {
  let id = read<string>(K.anon);
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    write(K.anon, id);
  }
  return id;
}

export type LocalEvent = { type: string; payload?: Record<string, unknown>; at: string };
export const loadLocalEvents = () => read<LocalEvent[]>(K.events) ?? [];
export const pushLocalEvent = (e: LocalEvent) => {
  const l = loadLocalEvents();
  l.push(e);
  write(K.events, l.slice(-500));
};

export const lastDiagKey = () => read<string>(K.diag);
export const setLastDiagKey = (k: string) => write(K.diag, k);

// ── 정함 코치 에이전트 기록 ──
export type CoachLogEntry = { at: string; mode: string; actions: string[]; outcome?: Record<string, "approved" | "declined" | "done"> };
const CK = "jh.coach";
export function loadCoach(): { last?: { day: string; result: unknown; runId?: number }; declined: string[]; log: CoachLogEntry[] } {
  try { return { declined: [], log: [], ...JSON.parse(localStorage.getItem(CK) || "{}") }; } catch { return { declined: [], log: [] }; }
}
export function saveCoach(v: ReturnType<typeof loadCoach>) {
  try { localStorage.setItem(CK, JSON.stringify({ ...v, log: v.log.slice(-60) })); } catch { /* 저장 공간 부족 시 무시 */ }
}

// ── 고민 상담에서 '내 루틴에 반영'한 할 일(이 기기에만 저장) ──
export type CounselNote = { at: string; summary: string; doNow: string[]; watch: string; doctor?: string };
const NK = "jh.counselNote";
export const loadCounselNote = () => read<CounselNote>(NK);
export const saveCounselNote = (n: CounselNote | null) => {
  if (n) return write(NK, n);
  try {
    localStorage.removeItem(NK);
    window.dispatchEvent(new Event("jh-store"));
  } catch {}
  return true;
};

// ── 찜·비교함(이 기기에 저장, 로그인 불필요) ──
const WK = "jh.wish", CK2 = "jh.compare";
export const COMPARE_MAX = 3;
export const loadWish = () => read<string[]>(WK) ?? [];
export const saveWish = (ids: string[]) => write(WK, ids.slice(0, 100));
export const loadCompare = () => read<string[]>(CK2) ?? [];
export const saveCompare = (ids: string[]) => write(CK2, ids.slice(0, COMPARE_MAX));

// ── 사진 스캔 기록(사진 없이 추정값만, 이 기기에 저장). 재스캔 비교용 ──
import type { ScanResult } from "./scan";
export type ScanRecord = Pick<ScanResult, "skinType" | "signals" | "ageRange" | "confidence" | "v"> & { at: string };
const SK = "jh.scans";
export const loadScans = () => read<ScanRecord[]>(SK) ?? [];
export function addScan(r: ScanResult) {
  if (!r.ok) return;
  const rec: ScanRecord = { at: new Date().toISOString().slice(0, 10), skinType: r.skinType, signals: r.signals, ageRange: r.ageRange, confidence: r.confidence, v: r.v };
  // 같은 날 여러 번 찍으면 마지막 것만 남긴다
  const list = loadScans().filter((x) => x.at !== rec.at);
  write(SK, [...list, rec].slice(-20));
}
export const clearScans = () => write(SK, []);
export const saveScansLocal = (l: ScanRecord[]) => write(SK, l.slice(-20));

// ── 내 제품 기록: 써 보니 맞았는지(good) 안 맞았는지(bad). 이 기기에만 저장 ──
export type FitMark = "good" | "bad";
const FK = "jh.fitmarks";
export const loadFitMarks = () => read<Record<string, FitMark>>(FK) ?? {};
export const saveFitMarks = (m: Record<string, FitMark>) => write(FK, m);

// ── 프로필(닉네임·한 줄 고민·사진·기본 정보). 로그인하면 클라우드에도 저장 ──
import type { Concern, SkinType } from "./model";
export type Profile = {
  nickname?: string;
  /** 요즘 피부 고민 한 줄 */
  bio?: string;
  /** 나이대 (예: 20대 초반) */
  age?: string;
  skinType?: SkinType | "unknown";
  /** 지금 걱정되는 고민(최대 3개) */
  worries?: Concern[];
  /** 프로필 사진(256px JPEG dataURL). 내가 고른 사진만 */
  avatar?: string;
  updatedAt?: string;
};
const PRK = "jh.profile";
export const loadProfile = () => read<Profile>(PRK) ?? {};
export const saveProfile = (p: Profile) => write(PRK, { ...p, updatedAt: new Date().toISOString() });
export const saveProfileLocal = (p: Profile) => write(PRK, p);
