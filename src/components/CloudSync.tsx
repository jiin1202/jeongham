"use client";
// 로그인한 동안 '내 피부' 기록(맞음/안 맞음, 찜, 스캔 추정값)이 바뀔 때마다 클라우드에 반영합니다.
// 화면에는 아무것도 그리지 않습니다. 가져오기는 로그인 직후 pullFromCloud가 합니다.
import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth";
import { pushMySkin, snapshotMySkin, type MySkin } from "@/lib/sync";

export default function CloudSync() {
  const { user } = useAuth();
  const uid = user?.id;
  const last = useRef<MySkin | null>(null);

  useEffect(() => {
    if (!uid) {
      last.current = null;
      return;
    }
    last.current = snapshotMySkin();
    let t: ReturnType<typeof setTimeout> | undefined;
    const run = () => {
      clearTimeout(t);
      t = setTimeout(async () => {
        const next = snapshotMySkin();
        const prev = last.current ?? next;
        last.current = next;
        try {
          await pushMySkin(uid, prev, next);
        } catch {
          /* 네트워크 오류는 다음 변경 때 다시 반영됩니다 */
        }
      }, 700);
    };
    window.addEventListener("jh-store", run);
    return () => {
      clearTimeout(t);
      window.removeEventListener("jh-store", run);
    };
  }, [uid]);

  return null;
}
