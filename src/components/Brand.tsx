// 사이트 이름은 그냥 "정함"이 아니라 따옴표로 묶어, 이름이라는 걸 분명히 보여 줍니다.
export default function Brand({ className = "" }: { className?: string }) {
  return <span className={`font-extrabold ${className}`}>“정함”</span>;
}
