import { NextRequest, NextResponse } from "next/server";

// ============================================================
// 型定義
// ============================================================
interface CalcRequest {
  残高: number;
  騰落率: number; // % 例: 1.24 → +1.24%
  リミッター: number; // % 例: 10 → ±10%
}

interface CalcResponse {
  success: boolean;
  新残高: number;
  変動額: number;
  変動率: number;
  リミッター適用: boolean;
}

// ============================================================
// POST /api/計算
// ============================================================
export async function POST(request: NextRequest) {
  let body: Partial<CalcRequest>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "JSONの解析に失敗しました" },
      { status: 400 }
    );
  }

  const { 残高, 騰落率, リミッター } = body;

  // バリデーション
  if (
    typeof 残高 !== "number" ||
    typeof 騰落率 !== "number" ||
    typeof リミッター !== "number"
  ) {
    return NextResponse.json(
      {
        success: false,
        error: "残高・騰落率・リミッターはすべて数値で指定してください",
      },
      { status: 400 }
    );
  }

  if (残高 < 0) {
    return NextResponse.json(
      { success: false, error: "残高は0以上の数値を指定してください" },
      { status: 400 }
    );
  }

  if (リミッター <= 0 || リミッター > 100) {
    return NextResponse.json(
      {
        success: false,
        error: "リミッターは1〜100の範囲で指定してください",
      },
      { status: 400 }
    );
  }

  // 計算
  // 騰落率・リミッターはともに % 単位で受け取る
  const limitPct = リミッター; // 例: 10 → ±10%
  const ratePct = 騰落率; // 例: 1.24 → +1.24%

  // リミッタークランプ
  const clampedRatePct = Math.max(-limitPct, Math.min(limitPct, ratePct));
  const リミッター適用 = Math.abs(ratePct) > limitPct;

  // 新残高 = 残高 × (1 + clampedRate / 100)
  const 変動額 = Math.round((残高 * clampedRatePct) / 100);
  const 新残高 = 残高 + 変動額;
  const 変動率 = Math.round(clampedRatePct * 100) / 100; // 小数2桁

  const result: CalcResponse = {
    success: true,
    新残高,
    変動額,
    変動率,
    リミッター適用,
  };

  return NextResponse.json(result);
}
