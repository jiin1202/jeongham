/* eslint-disable @next/next/no-img-element -- 내가 고른 프로필 사진(dataURL)이라 next/image를 쓰지 않음 */
import NavIcon from "./NavIcon";

/** 프로필 사진. 사진이 없으면 닉네임 첫 글자, 그것도 없으면 사람 아이콘 */
export default function Avatar({ src, name, size = 40, className = "" }: { src?: string; name?: string; size?: number; className?: string }) {
  const box = { width: size, height: size };
  if (src) return <img src={src} alt={name ? `${name} 프로필 사진` : "프로필 사진"} style={box} className={`shrink-0 rounded-[28%] object-cover ${className}`} />;
  return (
    <span style={box} className={`flex shrink-0 items-center justify-center rounded-[28%] bg-lemon text-ink ${className}`} aria-hidden="true">
      {name ? <span style={{ fontSize: size * 0.45 }} className="font-extrabold">{Array.from(name)[0]}</span> : <NavIcon d="M12 12a4 4 0 100-8 4 4 0 000 8zM5 20a7 7 0 0114 0" size={Math.round(size * 0.55)} />}
    </span>
  );
}
