import { NextRequest, NextResponse } from "next/server";

// ============================================================
// なぜ動いた？解説 API（ルールベース・子ども向け日本語）
// ============================================================

interface KaisetsuResponse {
  success: boolean;
  kasetsu: string;
  emoji: string;
}

function 解説を生成(hendouritsu: number): { kasetsu: string; emoji: string } {
  const r = hendouritsu;

  if (r >= 5) {
    return {
      emoji: "🚀",
      kasetsu:
        "すごくたくさんの人が「この株がほしい！」と思って買ったよ。みんなが元気いっぱいで、会社がもっと大きくなると期待しているんだって。",
    };
  }
  if (r >= 2) {
    return {
      emoji: "😊",
      kasetsu:
        "たくさんの人が株を買ったよ。「これからいいことがありそう」って思う人が増えたから、値段が上がったんだ。",
    };
  }
  if (r >= 0.5) {
    return {
      emoji: "🙂",
      kasetsu:
        "すこしだけ株を買う人が多かったみたい。じんわりと「よさそうだな」って思う人が増えたよ。",
    };
  }
  if (r > -0.5) {
    return {
      emoji: "😐",
      kasetsu:
        "今日はあまり動かなかったよ。買う人も売る人も同じくらいで、ほぼたいら。こういう日もあるんだ。",
    };
  }
  if (r > -2) {
    return {
      emoji: "🙁",
      kasetsu:
        "すこし心配した人が株を売ったよ。「今は売っておこうかな」って思う人が増えたから、値段が下がったんだ。",
    };
  }
  if (r > -5) {
    return {
      emoji: "😟",
      kasetsu:
        "心配した人が売ったよ。世界でなにか気になるニュースがあったり、「うーん」ってなる出来事があると、こうなることがあるよ。",
    };
  }
  return {
    emoji: "😱",
    kasetsu:
      "すごくたくさんの人が「早く売らなきゃ！」と思って売ったよ。世界で大きな出来事があると、こんなに動くことがあるんだ。でも、時間が経つと戻ることも多いよ。",
  };
}

export async function GET(req: NextRequest): Promise<NextResponse<KaisetsuResponse>> {
  const url = new URL(req.url);
  const rateStr = url.searchParams.get("rate");
  const rate = rateStr ? parseFloat(rateStr) : 0;

  if (isNaN(rate)) {
    return NextResponse.json(
      { success: false, kasetsu: "", emoji: "❓" },
      { status: 400 }
    );
  }

  const { kasetsu, emoji } = 解説を生成(rate);
  return NextResponse.json({ success: true, kasetsu, emoji });
}
