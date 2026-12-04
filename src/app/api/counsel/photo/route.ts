// 고민 상담용 사진 보기: 피부 고민 부위 사진을 받아 '눈에 보이는 것'만 짧게 정리해 돌려준다.
// 정면 얼굴이 아니어도 된다(턱·이마·볼 등 부위 사진). 사진은 저장하지 않고, 진단·질병명은 쓰지 않는다.
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MODELS = [process.env.OPENAI_VISION_MODEL, process.env.OPENAI_MODEL, "gpt-5.4-mini", "gpt-4.1-mini"].filter(Boolean) as string[];
const BASE = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");

const SYSTEM = `너는 남성 스킨케어 상담의 사진 보기 도우미야. 사용자가 고민 부위를 찍어 보냈다. 사진에서 '눈에 보이는 것'만 짧게 정리한다.
규칙:
- 의학적 진단·질병명·등급·치료·처방·약 이름을 말하지 않는다. "~처럼 보입니다", "~가 보입니다"로만 쓴다.
- 사람이 누구인지 식별하거나 외모를 평가하지 않는다.
- 피부가 거의 안 보이거나 너무 어둡거나 흐리면 ok=false.
- area: 고민이 보이는 부위(이마, 코, 볼, 턱, 입 주변, 목, 전체, 알 수 없음).
- notes: 보이는 것 1~4개. 존댓말, 각 40자 이내. 예: "턱 쪽에 붉게 올라온 부분이 여러 개 보입니다", "코 주변에 유분기가 보입니다". 크기·개수는 추정이라 단정하지 않는다.
- redFlag: 고름, 심한 붓기, 진물·물집, 넓게 번진 붉은 발진, 눈 주변 이상 등 병원 안내가 먼저일 만한 모습이 보이면 true.
JSON만 출력.`;

const SCHEMA = {
  name: "counsel_photo",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["ok", "area", "notes", "redFlag"],
    properties: {
      ok: { type: "boolean" },
      area: { type: "string", enum: ["이마", "코", "볼", "턱", "입 주변", "목", "전체", "알 수 없음"] },
      notes: { type: "array", items: { type: "string" }, maxItems: 4 },
      redFlag: { type: "boolean" },
    },
  },
};

const BANNED = /진단|질환|질병|피부염|주사|아토피|여드름\s?\d|등급|치료|처방|병원|항생제|스테로이드|연고|이소트레티노인|벤조일/;

export async function POST(req: Request) {
  const key = (process.env.OPENAI_API_KEY ?? "").trim();
  if (!key) return NextResponse.json({ error: "지금은 사진을 볼 수 없습니다." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  const image = String(body.image ?? "");
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image) || image.length > 3_000_000) {
    return NextResponse.json({ error: "사진 형식이 맞지 않습니다. 다른 사진으로 해 주십시오." }, { status: 400 });
  }
  for (const model of MODELS) {
    const r = await fetch(`${BASE}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        response_format: { type: "json_schema", json_schema: SCHEMA },
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: [{ type: "text", text: "고민 부위 사진이야. 보이는 것만 정리해 줘." }, { type: "image_url", image_url: { url: image, detail: "high" } }] },
        ],
      }),
      signal: AbortSignal.timeout(40000),
    }).catch(() => null);
    if (!r || !r.ok) continue;
    const j = await r.json().catch(() => ({}));
    try {
      const s = JSON.parse(j.choices?.[0]?.message?.content ?? "");
      const notes = (s.notes as string[]).filter((n) => !BANNED.test(n)).map((n) => n.slice(0, 60)).slice(0, 4);
      return NextResponse.json({ ok: !!s.ok && notes.length > 0, area: s.area, notes, redFlag: !!s.redFlag });
    } catch {
      continue;
    }
  }
  return NextResponse.json({ error: "사진을 보지 못했습니다. 잠시 뒤 다시 시도하거나 말로 설명해 주십시오." }, { status: 502 });
}
