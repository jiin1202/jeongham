"use client";
import { useEffect, useRef, useState } from "react";

/** 브라우저 카메라로 바로 촬영합니다. 찍은 사진은 File로 넘기고, 카메라는 끕니다. */
export default function CameraShot({ onFile, onClose }: { onFile: (f: File) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };

  useEffect(() => {
    let dead = false;
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) return setErr("이 브라우저에서는 바로 촬영을 쓸 수 없습니다. '앨범에서 고르기'를 눌러 주십시오.");
      try {
        const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
        if (dead) return st.getTracks().forEach((t) => t.stop());
        stream.current = st;
        const v = video.current;
        if (v) {
          v.srcObject = st;
          v.play().catch(() => setErr("카메라 화면을 띄우지 못했습니다. '취소' 후 '앨범에서 고르기'를 써 주십시오."));
        }
      } catch {
        setErr("카메라를 켜지 못했습니다. 주소창의 카메라 허용을 확인하거나 '앨범에서 고르기'를 눌러 주십시오.");
      }
    })();
    return () => {
      dead = true;
      stop();
    };
  }, []);

  const snap = () => {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")?.drawImage(v, 0, 0); // 미리보기는 거울처럼 보여도 저장되는 사진은 좌우를 뒤집지 않습니다
    c.toBlob(
      (b) => {
        if (!b) return setErr("사진을 만들지 못했습니다. 다시 눌러 주십시오.");
        stop();
        onFile(new File([b], "skin.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.9,
    );
  };

  return (
    <div className="mt-3 overflow-hidden rounded-2xl bg-ink">
      {err ? (
        <p className="px-4 py-6 text-[16px] leading-6 text-white/80">{err}</p>
      ) : (
        <video ref={video} playsInline muted aria-label="카메라 미리보기" className="aspect-[3/4] max-h-[420px] w-full -scale-x-100 object-cover" />
      )}
      <div className="grid grid-cols-2 gap-2 p-3">
        {!err && (
          <button type="button" onClick={snap} className="btn-primary h-11 text-[17px]">
            촬영
          </button>
        )}
        <button type="button" onClick={onClose} className={`btn h-11 bg-white/10 text-[17px] text-white ${err ? "col-span-2" : ""}`}>
          취소
        </button>
      </div>
    </div>
  );
}
