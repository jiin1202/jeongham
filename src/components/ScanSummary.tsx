// 스캔 총괄: 종합 피부 점수 + 피부 타입 설명 + 채우면 좋은 부분. 진단이 아니라 AI 추정값으로 계산한 참고용
import { SIGNAL_LABEL, SKIN_DESC, careFocus, overallScore, overallWord, type ScanSignals } from "@/lib/scan";
import type { SkinType } from "@/lib/model";

export default function ScanSummary({ signals, v, skinType, agreed = true }: { signals: ScanSignals; v?: number; skinType: SkinType; agreed?: boolean }) {
  const score = overallScore(signals, v);
  const focus = careFocus(signals, v);
  return (
    <section className="mt-6 rounded-2xl border-2 border-lemon-deep bg-lemon-wash p-5" aria-labelledby="scan-total-h">
      <h2 id="scan-total-h" className="text-[19.5px] font-bold">총괄</h2>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="text-[15px] text-steel">종합 피부 점수</span>
        <b className="text-[35px] leading-none tabular-nums">{score}</b>
        <span className="text-[16px] text-steel">/ 100 · {overallWord(score)}</span>
      </p>
      <p className="mt-3 text-[16px] leading-6">{agreed ? SKIN_DESC[skinType] : "피부 타입은 사진만으로 판단이 엇갈립니다. 다음 질문에서 확인하겠습니다."}</p>
      <div className="mt-3">
        <p className="text-[16px] font-semibold">채우면 좋은 부분</p>
        {focus.length ? (
          <ul className="mt-1.5 space-y-1.5 text-[16px] leading-6">
            {focus.map((f) => (
              <li key={f.key}>
                <b>{SIGNAL_LABEL[f.key]} {f.pct}%</b> <span className="text-steel">{f.tip}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1.5 text-[16px] leading-6 text-steel">사진에서는 눈에 띄게 높은 항목이 없습니다. 사진에 안 보이는 고민(예: 가끔 올라오는 트러블)은 다음 질문에서 알려 주십시오.</p>
        )}
      </div>
      <p className="mt-3 text-[14px] text-mist">종합 점수는 특징 7개의 퍼센트를 가중 평균해 계산한 참고값입니다. 사진 한 장으로 추정하기 때문에 화질·조명·각도에 따라 정확도가 달라질 수 있습니다.</p>
    </section>
  );
}
