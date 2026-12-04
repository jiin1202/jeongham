"use client";
import { useEffect, useState } from "react";
import { loadProfile, type Profile } from "@/lib/store";

/** 프로필을 읽고, 바뀌면(다른 탭·로그인 동기화 포함) 다시 읽는다 */
export function useProfile(): Profile {
  const [p, setP] = useState<Profile>({});
  useEffect(() => {
    const sync = () => setP(loadProfile());
    sync();
    window.addEventListener("jh-store", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("jh-store", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return p;
}
