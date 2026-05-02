import { NextRequest, NextResponse } from "next/server";

// ============================================================
// 型定義
// ============================================================
interface OtetsudaiKanryouRequest {
  タスクId: string;
  選択: "つかう" | "うんようする";
  points: number;
  現在残高tsukaeru?: number;
  現在残高unyou?: number;
}

interface OtetsudaiKanryouResponse {
  success: boolean;
  付与ポイント: number;
  残高更新後: {
    tsukaeru: number;
    unyou: number;
  };
}

// ============================================================
// POST /api/お手伝い完了
// ============================================================
export async function POST(request: NextRequest) {
  let body: Partial<OtetsudaiKanryouRequest>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "JSONの解析に失敗しました" },
      { status: 400 }
    );
  }

  const {
    タスクId,
    選択,
    points,
    現在残高tsukaeru = 0,
    現在残高unyou = 0,
  } = body;

  // バリデーション
  if (!タスクId || typeof タスクId !== "string") {
    return NextResponse.json(
      { success: false, error: "タスクIdは文字列で指定してください" },
      { status: 400 }
    );
  }

  if (選択 !== "つかう" && 選択 !== "うんようする") {
    return NextResponse.json(
      {
        success: false,
        error: "選択は「つかう」または「うんようする」のどちらかです",
      },
      { status: 400 }
    );
  }

  if (typeof points !== "number" || points <= 0) {
    return NextResponse.json(
      { success: false, error: "pointsは1以上の数値で指定してください" },
      { status: 400 }
    );
  }

  // 1pt = 1円で付与
  const 付与ポイント = points;
  const 付与額 = points;

  const 残高更新後 = {
    tsukaeru: 現在残高tsukaeru ?? 0,
    unyou: 現在残高unyou ?? 0,
  };

  if (選択 === "つかう") {
    残高更新後.tsukaeru += 付与額;
  } else {
    残高更新後.unyou += 付与額;
  }

  const result: OtetsudaiKanryouResponse = {
    success: true,
    付与ポイント,
    残高更新後,
  };

  return NextResponse.json(result);
}
