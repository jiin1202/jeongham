// 얼굴 사진 스캔 API: 사진을 받아 AI(비전 모델)로 보이는 특징만 추정해 돌려준다.
// 사진은 저장·기록하지 않는다(메모리에서 OpenAI로 보내고 끝). 진단·질병명은 내지 않는다.
import { NextResponse } from "next/server";
import type { ScanResult, ScanSignals } from "@/lib/scan";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MODELS = [process.env.OPENAI_VISION_MODEL, process.env.OPENAI_MODEL, "gpt-5.4", "gpt-5.4-mini", "gpt-4.1-mini"].filter(Boolean) as string[];
const BASE = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");

const SYSTEM = `너는 남성 스킨케어 서비스의 사진 분석 도우미야. 얼굴 사진에서 '눈에 보이는 피부 특징'만 추정한다.
규칙:
- 의학적 진단·질병명(여드름 등급, 지루성 피부염, 주사, 아토피 등)을 말하지 않는다. "보이는 특징"으로만 쓴다.
- 사람이 누구인지 식별하거나 인종·외모 평가를 하지 않는다.
- 사진 품질이 나쁘면 ok=false와 issue를 준다: no_face(얼굴 없음), multiple_faces, too_dark, blurry, makeup_or_filter(뷰티 필터·보정·메이크업), not_frontal.
- signals는 0~100 정수(5 단위). 100은 '이 특징이 가장 심한 얼굴'을 기준으로 한 최대치다. 0=안 보임, 25=아주 약하게 보임, 50=보통, 75=뚜렷함, 100=매우 심함. 뚜렷하지 않으면 높게 주지 말고, 조명 때문에 판단이 어려운 부분은 낮은 확신도로 표시한다. 사진 한 장 전체를 보고 한 번에 점수를 낸다. shine=얼굴 전체 번들거림, tzoneShine=이마·코 번들거림, redness=붉은기, blemishes=올라온 트러블, pores=모공, dryness=건조·각질, darkSpots=트러블 흔적·잡티.
- skinType: 볼까지 번들거리면 oily, 이마·코만이면 combo, 각질·당김이 보이면 dry, 어느 쪽도 뚜렷하지 않으면 normal.
- ageRange: 겉보기 나이대 추정(10대 후반/20대 초반/20대 중후반/30대 이상/알 수 없음). 확신이 없으면 '알 수 없음'.
- notes: 사진에서 본 것을 근거로 한 짧은 관찰 최대 3개(존댓말, 각 40자 이내, 예: "이마와 코에 유분이 보입니다"). 조명·각도 한계도 말해도 된다.
- confidence: 사진 품질과 보이는 정도에 따라 low/medium/high.
JSON만 출력.`;

const SCHEMA = {
  name: "scan",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["ok", "issue", "ageRange", "skinType", "signals", "notes", "confidence"],
    properties: {
      ok: { type: "boolean" },
      issue: { type: "string", enum: ["none", "no_face", "multiple_faces", "too_dark", "blurry", "makeup_or_filter", "not_frontal"] },
      ageRange: { type: "string", enum: ["10대 후반", "20대 초반", "20대 중후반", "30대 이상", "알 수 없음"] },
      skinType: { type: "string", enum: ["dry", "oily", "combo", "normal"] },
      signals: {
        type: "object",
        additionalProperties: false,
        required: ["shine", "tzoneShine", "redness", "blemishes", "pores", "dryness", "darkSpots"],
        properties: Object.fromEntries(["shine", "tzoneShine", "redness", "blemishes", "pores", "dryness", "darkSpots"].map((k) => [k, { type: "integer", minimum: 0, maximum: 100 }])),
      },
      notes: { type: "array", items: { type: "string" }, maxItems: 3 },
      confidence: { type: "string", enum: ["low", "medium", "high"] },
    },
  },
};

const BANNED = /진단|질환|질병|피부염|주사|아토피|여드름\s?\d|등급|치료|처방|병원/;

const RUNS = 3;
const KEYS = ["shine", "tzoneShine", "redness", "blemishes", "pores", "dryness", "darkSpots"] as const;
const CONF_ORDER = ["low", "medium", "high"] as const;
type Usage = { input: number; output: number };
type One = { result: ScanResult; model: string; usage: Usage | null };

/** 사진 한 장을 한 번 판단한다. 모델 후보를 차례로 시도하고, 모두 실패하면 null */
async function judgeOnce(key: string, image: string): Promise<{ one: One | null; err: string }> {
  let lastErr = "";
  for (const model of MODELS) {
    const r = await fetch(`${BASE}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        response_format: { type: "json_schema", json_schema: SCHEMA },
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: [{ type: "text", text: "이 사진의 피부 특징을 추정해 줘." }, { type: "image_url", image_url: { url: image, detail: "high" } }] },
        ],
      }),
      signal: AbortSignal.timeout(50000),
    }).catch((e) => ({ ok: false, status: 0, json: async () => ({ error: { message: String(e) } }) }) as unknown as Response);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      lastErr = `${model} ${r.status} ${(j as { error?: { code?: string } }).error?.code ?? ""}`.trim();
      continue;
    }
    let s: ScanResult;
    try {
      s = JSON.parse(j.choices?.[0]?.message?.content ?? "");
    } catch {
      lastErr = `${model} format`;
      continue;
    }
    // 정책 검사: 진단·질병 표현이 든 관찰은 버리고, 품질 문제면 추정값을 쓰지 않게 표시
    s.notes = (s.notes ?? []).filter((n) => !BANNED.test(n)).map((n) => n.slice(0, 60)).slice(0, 3);
    if (s.issue !== "none") s.ok = false;
    return { one: { result: s, model, usage: j.usage ? { input: j.usage.prompt_tokens, output: j.usage.completion_tokens } : null }, err: "" };
  }
  return { one: null, err: lastErr };
}

const round5 = (n: number) => Math.max(0, Math.min(100, Math.round(n / 5) * 5));
const median = (xs: number[]) => {
  const a = [...xs].sort((x, y) => x - y);
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
/** 다수결. 동률이면 먼저 나온 값 */
const majority = <T,>(xs: T[]): T => {
  let best = xs[0], bestN = 0;
  for (const x of xs) {
    const n = xs.filter((y) => y === x).length;
    if (n > bestN) [best, bestN] = [x, n];
  }
  return best;
};

export async function POST(req: Request) {
  const key = (process.env.OPENAI_API_KEY ?? "").trim();
  if (!key) return NextResponse.json({ error: "지금은 사진 스캔을 쓸 수 없습니다." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  const image = String(body.image ?? "");
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image) || image.length > 3_000_000) {
    return NextResponse.json({ error: "사진 형식이 맞지 않습니다. 다시 찍어 주십시오." }, { status: 400 });
  }
  const t0 = Date.now();
  // 같은 사진을 3번 동시에 판단시켜 흔들림을 줄인다(특징별 중앙값)
  const settled = await Promise.all(Array.from({ length: RUNS }, () => judgeOnce(key, image)));
  const ones = settled.map((x) => x.one).filter((x): x is One => x !== null);
  if (!ones.length) {
    return NextResponse.json({ error: "사진을 분석하지 못했습니다. 잠시 뒤 다시 시도하거나 질문으로 진단해 주십시오.", detail: settled.map((x) => x.err).find(Boolean) ?? "" }, { status: 502 });
  }
  const usage = ones.some((o) => o.usage)
    ? ones.reduce<Usage>((a, o) => ({ input: a.input + (o.usage?.input ?? 0), output: a.output + (o.usage?.output ?? 0) }), { input: 0, output: 0 })
    : null;
  const good = ones.filter((o) => o.result.ok);
  const issues = ones.map((o) => o.result.issue); // 판단별 품질 문제(측정·점검용)
  // 사진 품질 문제(ok=false)만 있거나, 판단이 2번 이상 이어졌는데 통과한 게 1번뿐이면(애매한 사진) 점수를 내지 않고 품질 안내를 쓴다.
  // 3번 중 1번만 통과한 사진의 점수는 흔들림이 크다(측정: 최대 35%p)
  if (!good.length || (ones.length >= 2 && good.length < 2)) {
    const r = (ones.find((o) => !o.result.ok) ?? ones[0]).result;
    r.ok = false;
    if (r.issue === "none") r.issue = "not_frontal";
    r.v = 2;
    return NextResponse.json({ result: r, model: ones[0].model, ms: Date.now() - t0, usage, runs: ones.length, issues });
  }
  const rs = good.map((o) => o.result);
  const signals = {} as ScanSignals;
  const spread = {} as ScanSignals;
  for (const k of KEYS) {
    const vals = rs.map((r) => r.signals[k]);
    signals[k] = round5(median(vals));
    spread[k] = Math.max(...vals) - Math.min(...vals);
  }
  const skinTypes = rs.map((r) => r.skinType);
  const result: ScanResult = {
    ...rs[0],
    ageRange: majority(rs.map((r) => r.ageRange)),
    skinType: majority(skinTypes),
    skinTypes,
    signals,
    // 3번 중 일부만 통과했으면 확신도를 낮춘다
    confidence: good.length < ones.length ? "low" : rs.map((r) => r.confidence).sort((a, b) => CONF_ORDER.indexOf(a) - CONF_ORDER.indexOf(b))[0],
    v: 2,
  };
  return NextResponse.json({ result, model: good[0].model, ms: Date.now() - t0, usage, runs: rs.length, spread, skinTypes, issues });
}
