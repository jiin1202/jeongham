#!/usr/bin/env python3
"""같은 사진을 /api/scan에 N번 보내 점수가 얼마나 흔들리는지 잰다(수정 후 측정).
사용: python3 scripts/eval/scan/measure.py <사진 경로> [횟수=3] [주소=http://localhost:3000]
- 사진은 저장소 밖에 둔다(커밋 금지). 출력에는 이름·사진이 없고 숫자만 나온다.
- 호출마다 서버가 이미 3회 중앙값을 내므로, 호출 사이의 차이 = 수정 후 최종 점수의 흔들림이다.
- 서버에 OPENAI_API_KEY가 있어야 한다(.env.local)."""
import base64, io, json, sys, urllib.request
from PIL import Image, ImageOps

path = sys.argv[1]
n = int(sys.argv[2]) if len(sys.argv) > 2 else 3
base = sys.argv[3] if len(sys.argv) > 3 else "http://localhost:3000"
im = ImageOps.exif_transpose(Image.open(path)).convert("RGB"); im.thumbnail((720, 720))  # 아이폰 사진의 회전 정보를 반영
buf = io.BytesIO(); im.save(buf, "JPEG", quality=80)
body = json.dumps({"image": "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()}).encode()

rows = []
for i in range(n):
    req = urllib.request.Request(base + "/api/scan/", body, {"content-type": "application/json"})
    r = json.load(urllib.request.urlopen(req, timeout=120))
    rows.append(r); print(f"{i+1}회 완료 ({r.get('ms')}ms, 모델 {r.get('model')}, 성공 {r.get('runs')}판단, 품질 {r.get('issues')})", file=sys.stderr)

bad = [r.get("issues") or [r["result"].get("issue")] for r in rows]
if all(r["result"].get("issue") not in (None, "none") for r in rows):
    print(f"측정 제외: 사진 품질 문제로 걸러졌다 → {bad}  (점수는 의미 없음)")
    sys.exit(0)

LAB = {"pores": "모공", "tzoneShine": "번들거림(이마·코)", "shine": "번들거림(전체)", "dryness": "건조·각질", "redness": "붉은기", "darkSpots": "잡티", "blemishes": "트러블"}
print("| 특징 | " + " | ".join(f"{i+1}회" for i in range(n)) + " | 최대-최소 | 한 호출 안 3판단 최대 흔들림 |")
print("|---|" + "---|" * (n + 2))
worst = 0
for k, lab in LAB.items():
    v = [r["result"]["signals"][k] for r in rows]
    inner = max((r.get("spread") or {}).get(k, 0) for r in rows)
    worst = max(worst, max(v) - min(v))
    print(f"| {lab} | " + " | ".join(str(x) for x in v) + f" | {max(v)-min(v)}%p | {inner}%p |")
print("| 피부 타입(3판단) | " + " | ".join("/".join(r["result"].get("skinTypes") or [r["result"]["skinType"]]) for r in rows) + " | | |")
print(f"\n수정 후 최대 흔들림: {worst}%p  (수정 전: 이마·코 번들거림 20%p)")
