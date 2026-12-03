/** 브랜드 이름 타일. 로고는 모든 브랜드가 같은 모습이어야 해서 쓰지 않고, 이름을 같은 스타일로 보여 줍니다. */
export default function BrandLogo({ name, size = 56, className = "" }: { name: string; size?: number; className?: string }) {
  // 글자 수에 따라 크기를 줄여 이름 전체가 타일 안에 들어가게 합니다
  const n = Array.from(name).length;
  const fs = size * (n <= 2 ? 0.34 : n === 3 ? 0.27 : n === 4 ? 0.22 : n <= 6 ? 0.19 : 0.16);
  return (
    <span
      style={{ width: size, height: size, fontSize: fs }}
      role="img"
      aria-label={name}
      className={`flex shrink-0 items-center justify-center break-keep rounded-[14px] bg-fog p-1 text-center font-extrabold leading-[1.15] tracking-[-0.03em] text-ink ${className}`}
    >
      {name}
    </span>
  );
}
