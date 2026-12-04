"use client";
// 프로필 수정: 사진, 닉네임(로그인 시), 한 줄 고민, 나이대, 피부 타입, 지금 걱정. 언제든 다시 고칠 수 있다.
import { useRef, useState } from "react";
import Link from "next/link";
import Avatar from "./Avatar";
import { useAuth } from "@/lib/auth";
import { cloudEnabled } from "@/lib/supabase";
import { avatarFromFile } from "@/lib/photo";
import { concernLabel, skinTypeLabel } from "@/lib/quiz";
import { CONCERN_HUE, HUE } from "@/lib/tone";
import { saveProfile, type Profile } from "@/lib/store";
import type { Concern, SkinType } from "@/lib/model";

export const AGES = ["10대 후반", "20대 초반", "20대 중반", "20대 후반", "30대 이상"];
export const SKIN_CHOICES: { v: SkinType | "unknown"; label: string }[] = [
  { v: "dry", label: skinTypeLabel.dry },
  { v: "oily", label: skinTypeLabel.oily },
  { v: "combo", label: skinTypeLabel.combo },
  { v: "normal", label: skinTypeLabel.normal },
  { v: "unknown", label: "잘 모르겠어요" },
];
const CONCERNS = Object.keys(concernLabel) as Concern[];
const BIO_MAX = 60;

export default function ProfileEditor({ initial, onClose }: { initial: Profile; onClose: () => void }) {
  const { user } = useAuth();
  const [nickname, setNickname] = useState(initial.nickname ?? "");
  const [bio, setBio] = useState(initial.bio ?? "");
  const [age, setAge] = useState(initial.age ?? "");
  const [skin, setSkin] = useState<Profile["skinType"]>(initial.skinType);
  const [worries, setWorries] = useState<Concern[]>(initial.worries ?? []);
  const [avatar, setAvatar] = useState(initial.avatar);
  const [err, setErr] = useState("");
  const [saved, setSaved] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const pickPhoto = async (f: File | undefined) => {
    if (!f) return;
    setErr("");
    try {
      setAvatar(await avatarFromFile(f));
    } catch {
      setErr("사진을 열지 못했습니다. 다른 사진으로 해 주십시오.");
    }
  };
  const toggleWorry = (c: Concern) => setWorries((w) => (w.includes(c) ? w.filter((x) => x !== c) : w.length >= 3 ? w : [...w, c]));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const nick = nickname.trim();
    if (user && nick && (nick.length < 2 || nick.length > 12)) return setErr("닉네임은 2~12자로 정해 주십시오.");
    saveProfile({
      nickname: user ? nick || undefined : initial.nickname,
      bio: bio.trim() || undefined,
      age: age || undefined,
      skinType: skin,
      worries: worries.length ? worries : undefined,
      avatar,
    });
    setErr("");
    setSaved(true);
    setTimeout(onClose, 900);
  };

  const label = "block text-[14px] font-extrabold";
  const chip = (on: boolean) => `rounded-full border-2 px-3.5 py-2 text-[14px] font-bold transition-colors ${on ? "border-ink bg-lemon text-ink" : "border-line bg-white text-steel hover:border-ink hover:text-ink"}`;

  return (
    <form onSubmit={submit} className="mt-5 rounded-[24px] border-2 border-ink bg-white p-5 shadow-[4px_4px_0_0_#1C2430] sm:p-7" aria-label="프로필 수정">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[20px] font-extrabold tracking-[-0.03em]">프로필 수정하기</h2>
        <button type="button" onClick={onClose} className="rounded-full bg-fog px-3 py-1.5 text-[13px] font-bold hover:bg-line">닫기</button>
      </div>
      <p className="mt-1 text-[13px] text-steel">언제든 다시 고칠 수 있습니다. {user ? "로그인한 동안 다른 기기에서도 이어집니다." : "로그인하면 다른 기기에서도 이어집니다."}</p>

      <div className="mt-6 grid gap-7">
        {/* 사진 */}
        <div className="flex items-center gap-4">
          <Avatar src={avatar} name={nickname || initial.nickname} size={84} />
          <div>
            <p className={label}>프로필 사진</p>
            <p className="mt-0.5 text-[12.5px] text-steel">원하는 사진을 고르면 가운데를 정사각형으로 잘라 씁니다.</p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => file.current?.click()} className="btn-dark h-10 px-4 text-[13.5px]">사진 고르기</button>
              {avatar && <button type="button" onClick={() => setAvatar(undefined)} className="btn-ghost h-10 px-4 text-[13.5px]">삭제</button>}
            </div>
            <input ref={file} type="file" accept="image/*" className="sr-only" aria-label="프로필 사진 고르기" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; pickPhoto(f); }} />
          </div>
        </div>

        {/* 닉네임 */}
        <div>
          <label htmlFor="pf-nick" className={label}>닉네임</label>
          {user ? (
            <input id="pf-nick" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={12} placeholder="2~12자, 예: 번들거리는곰" className="mt-2 h-12 w-full max-w-sm rounded-xl border-2 border-line px-4 text-[15px] outline-none focus:border-ink" />
          ) : (
            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl bg-fog px-4 py-3 text-[14px]">
              <span className="text-steel">닉네임은 로그인하면 정할 수 있습니다.</span>
              {cloudEnabled && <Link href="/login" className="rounded-full bg-lemon px-3 py-1.5 text-[13px] font-extrabold">로그인하기 ›</Link>}
            </div>
          )}
        </div>

        {/* 한 줄 고민 */}
        <div>
          <label htmlFor="pf-bio" className={label}>요즘 피부 고민 한 줄</label>
          <input id="pf-bio" value={bio} onChange={(e) => setBio(e.target.value.slice(0, BIO_MAX))} maxLength={BIO_MAX} placeholder="예: 면도하고 나면 턱이 항상 따갑고 빨개져요" className="mt-2 h-12 w-full rounded-xl border-2 border-line px-4 text-[15px] outline-none focus:border-ink" />
          <p className="mt-1 text-right text-[12px] tabular-nums text-mist">{bio.length}/{BIO_MAX}</p>
        </div>

        {/* 기본 정보 */}
        <div>
          <p className={label}>나이대</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="나이대">
            {AGES.map((a) => (
              <button key={a} type="button" aria-pressed={age === a} onClick={() => setAge(age === a ? "" : a)} className={chip(age === a)}>{a}</button>
            ))}
          </div>
        </div>
        <div>
          <p className={label}>피부 타입</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="피부 타입">
            {SKIN_CHOICES.map((s) => (
              <button key={s.v} type="button" aria-pressed={skin === s.v} onClick={() => setSkin(skin === s.v ? undefined : s.v)} className={chip(skin === s.v)}>{s.label}</button>
            ))}
          </div>
          <p className="mt-1.5 text-[12.5px] text-steel">진단 결과가 있으면 그 값을 기본으로 보여 주고, 여기서 고른 값을 우선합니다.</p>
        </div>
        <div>
          <p className={label}>지금 걱정되는 것 <span className="font-medium text-steel">(최대 3개)</span></p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="지금 걱정되는 고민">
            {CONCERNS.map((c) => {
              const on = worries.includes(c);
              return (
                <button key={c} type="button" aria-pressed={on} onClick={() => toggleWorry(c)} className={`rounded-full px-3.5 py-2 text-[14px] font-bold transition-colors ${on ? `${HUE[CONCERN_HUE[c]].solid} ring-2 ring-ink` : `${HUE[CONCERN_HUE[c]].chip} opacity-80 hover:opacity-100`}`}>
                  {concernLabel[c]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {err && <p role="alert" className="mt-5 text-[14px] font-medium text-rose">{err}</p>}
      {saved && <p role="status" className="mt-5 text-[14px] font-extrabold">저장했습니다.</p>}
      <div className="mt-6 flex gap-2">
        <button type="submit" className="btn-primary h-12 flex-1 text-[15px] sm:flex-none sm:px-10">저장하기</button>
        <button type="button" onClick={onClose} className="btn-ghost h-12 px-6 text-[15px]">취소</button>
      </div>
    </form>
  );
}
