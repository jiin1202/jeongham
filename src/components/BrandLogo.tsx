/* eslint-disable @next/next/no-img-element -- 브랜드 로고는 public에 저장된 작은 파일이라 next/image 최적화를 쓰지 않음 */
import { BRAND_LOGO } from "@/data/brandLogos";
import { HUE, type Hue } from "@/lib/tone";

const HUES: Hue[] = ["red", "violet", "blue", "orange", "pink", "green", "indigo"];
const hueOf = (name: string) => HUES[Array.from(name).reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];

/** 브랜드 로고. 로고 파일이 없으면 이름 첫 글자를 색 타일에 보여 줍니다. */
export default function BrandLogo({ name, size = 56, className = "" }: { name: string; size?: number; className?: string }) {
  const src = BRAND_LOGO[name];
  const box = { width: size, height: size };
  if (src)
    return (
      <span style={box} className={`flex shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-line bg-white p-1.5 ${className}`}>
        <img src={src} alt={`${name} 로고`} loading="lazy" className="h-full w-full object-contain" />
      </span>
    );
  return (
    <span style={{ ...box, fontSize: size * 0.4 }} aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-[14px] font-extrabold ${HUE[hueOf(name)].chip} ${className}`}>
      {Array.from(name)[0]}
    </span>
  );
}
