/* eslint-disable @next/next/no-img-element -- 브랜드 로고는 public에 저장된 작은 파일이라 next/image 최적화를 쓰지 않음 */
import { BRAND_LOGO } from "@/data/brandLogos";
import { HUE, type Hue } from "@/lib/tone";

const HUES: Hue[] = ["red", "violet", "blue", "orange", "pink", "green", "indigo"];
const hueOf = (name: string) => HUES[Array.from(name).reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];

/** 브랜드 로고. 로고 파일이 없으면 이름 첫 글자를 색 타일에 보여 줍니다. */
export default function BrandLogo({ name, size = 56, className = "" }: { name: string; size?: number; className?: string }) {
  const src = BRAND_LOGO[name];
  const box = { width: size, height: size };
  // 로고 비율대로 보여 줍니다. 가로로 긴 로고는 타일이 최대 3배까지 넓어집니다.
  if (src)
    return (
      <span style={{ height: size, minWidth: size }} className={`inline-flex min-w-0 max-w-full shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-line bg-white p-2 ${className}`}>
        <img src={src} alt={`${name} 로고`} loading="lazy" style={{ maxWidth: size * 3 - 16 }} className="h-full w-auto min-w-0 max-w-full object-contain" />
      </span>
    );
  // 로고가 없으면 브랜드 이름 전체를 색 타일에 보여 줍니다(글자 수에 따라 크기를 줄임)
  const n = Array.from(name).length;
  const fs = size * (n <= 2 ? 0.34 : n === 3 ? 0.27 : n === 4 ? 0.22 : n <= 6 ? 0.19 : 0.16);
  return (
    <span style={{ ...box, fontSize: fs }} role="img" aria-label={name} className={`flex shrink-0 items-center justify-center break-keep rounded-[14px] p-1 text-center font-extrabold leading-[1.15] tracking-[-0.03em] ${HUE[hueOf(name)].chip} ${className}`}>
      {name}
    </span>
  );
}
