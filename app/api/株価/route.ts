import { NextRequest, NextResponse } from "next/server";

// ============================================================
// 型定義
// ============================================================
interface KabukaResponse {
  success: boolean;
  データ: KabukaData;
  cache?: boolean;
  cacheAge?: string;
  error?: string;
}

interface KabukaData {
  symbol: string;
  なまえ: string;
  kakaく: number | null;
  zentsuhi: number | null;
  hendouritsu: number;
  hendougaku: number;
  hokouType: "あがった" | "さがった" | "たいら";
  hyoujou: "😊" | "😐" | "😟";
  kodomomessage: string;
  koushinhiji: string;
  cache: boolean;
}

// ============================================================
// 銘柄マスタ
// ============================================================
const SYMBOL_MAP: Record<string, { yahooSymbol: string; なまえ: string }> = {
  N225: { yahooSymbol: "^N225", なまえ: "日経平均株価" },
  "7203.T": { yahooSymbol: "7203.T", なまえ: "トヨタ自動車" },
  "6758.T": { yahooSymbol: "6758.T", なまえ: "ソニーグループ" },
  "7974.T": { yahooSymbol: "7974.T", なまえ: "任天堂" },
  "9984.T": { yahooSymbol: "9984.T", なまえ: "ソフトバンクG" },
};

// ============================================================
// キャッシュ（メモリ内、サーバー再起動でリセット）
// ============================================================
const cache = new Map<string, { data: KabukaData; timestamp: number }>();
const CACHE_TTL_MS = 15 * 60 * 1000; // 15分

// ============================================================
// 変動率から表情・メッセージを決定
// ============================================================
function getHyoujou(rate: number): {
  hyoujou: "😊" | "😐" | "😟";
  hokouType: "あがった" | "さがった" | "たいら";
  kodomomessage: string;
} {
  if (rate >= 0.5) {
    return {
      hyoujou: "😊",
      hokouType: "あがった",
      kodomomessage: "きのうより あがったよ！",
    };
  } else if (rate <= -0.5) {
    return {
      hyoujou: "😟",
      hokouType: "さがった",
      kodomomessage: "きのうより さがったよ。また あがるかな？",
    };
  } else {
    return {
      hyoujou: "😐",
      hokouType: "たいら",
      kodomomessage: "きのうと だいたい おなじだよ",
    };
  }
}

// ============================================================
// Yahoo Finance 非公式APIから株価取得
// ============================================================
async function fetchFromYahoo(yahooSymbol: string): Promise<{
  kakaku: number;
  zentsuhi: number;
} | null> {
  const encodedSymbol = encodeURIComponent(yahooSymbol);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodedSymbol}?interval=1d&range=2d`;

  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; OuenNote/1.0)",
    },
    next: { revalidate: 0 }, // キャッシュしない（自前でキャッシュ管理）
  });

  if (!res.ok) return null;

  const json = await res.json();
  const result = json?.chart?.result?.[0];
  if (!result) return null;

  const meta = result.meta;
  const kakaku: number = meta?.regularMarketPrice ?? meta?.previousClose;
  const zentsuhi: number = meta?.previousClose ?? meta?.chartPreviousClose;

  if (!kakaku || !zentsuhi) return null;

  return { kakaku, zentsuhi };
}

// ============================================================
// フォールバック: モックデータ
// ============================================================
function getMockData(symbol: string, なまえ: string): KabukaData {
  const { hyoujou, hokouType, kodomomessage } = getHyoujou(0);
  return {
    symbol,
    なまえ,
    kakaく: null,
    zentsuhi: null,
    hendouritsu: 0,
    hendougaku: 0,
    hokouType,
    hyoujou,
    kodomomessage: "きょうはデータをよみこめなかったよ",
    koushinhiji: new Date().toISOString(),
    cache: false,
  };
}

// ============================================================
// GET /api/株価
// ============================================================
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol");

  // バリデーション
  if (!symbol) {
    return NextResponse.json(
      {
        success: false,
        error: "symbolパラメータが必要です（例: ?symbol=N225）",
        データ: null,
      },
      { status: 400 }
    );
  }

  const master = SYMBOL_MAP[symbol];
  if (!master) {
    return NextResponse.json(
      {
        success: false,
        error: `「${symbol}」はたいおうしていないシンボルです`,
        データ: null,
      },
      { status: 400 }
    );
  }

  const { yahooSymbol, なまえ } = master;

  // キャッシュチェック
  const cached = cache.get(symbol);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    const ageMinutes = Math.floor((Date.now() - cached.timestamp) / 60000);
    return NextResponse.json({
      success: true,
      データ: { ...cached.data, cache: true },
      cache: true,
      cacheAge: `${ageMinutes}分まえ`,
    } satisfies KabukaResponse);
  }

  // Yahoo Finance からデータ取得
  try {
    const yahooData = await fetchFromYahoo(yahooSymbol);

    if (!yahooData) {
      // キャッシュが古くても返す（24時間以内）
      if (cached && Date.now() - cached.timestamp < 24 * 60 * 60 * 1000) {
        const ageMinutes = Math.floor((Date.now() - cached.timestamp) / 60000);
        return NextResponse.json({
          success: true,
          データ: { ...cached.data, cache: true },
          cache: true,
          cacheAge: `${ageMinutes}分まえ（データよみこみに しっぱいしました）`,
        } satisfies KabukaResponse);
      }

      // キャッシュなし → モック
      return NextResponse.json({
        success: false,
        error: "データをよみこめませんでした",
        データ: getMockData(symbol, なまえ),
        cache: false,
      } satisfies KabukaResponse);
    }

    // 変動率計算
    const { kakaku, zentsuhi } = yahooData;
    const hendouritsu = ((kakaku - zentsuhi) / zentsuhi) * 100;
    const hendougaku = kakaku - zentsuhi;
    const { hyoujou, hokouType, kodomomessage } = getHyoujou(hendouritsu);

    const data: KabukaData = {
      symbol,
      なまえ,
      kakaく: Math.round(kakaku * 100) / 100,
      zentsuhi: Math.round(zentsuhi * 100) / 100,
      hendouritsu: Math.round(hendouritsu * 100) / 100,
      hendougaku: Math.round(hendougaku * 100) / 100,
      hokouType,
      hyoujou,
      kodomomessage,
      koushinhiji: new Date().toISOString(),
      cache: false,
    };

    // キャッシュ保存
    cache.set(symbol, { data, timestamp: Date.now() });

    return NextResponse.json({
      success: true,
      データ: data,
      cache: false,
    } satisfies KabukaResponse);
  } catch (err) {
    console.error("[株価API] エラー:", err);

    // エラー時もキャッシュがあれば返す
    if (cached) {
      return NextResponse.json({
        success: true,
        データ: { ...cached.data, cache: true },
        cache: true,
        cacheAge: "（エラー のため キャッシュを使用）",
      } satisfies KabukaResponse);
    }

    return NextResponse.json(
      {
        success: false,
        error: "よみこみに しっぱいしました",
        データ: getMockData(symbol, なまえ),
      },
      { status: 500 }
    );
  }
}
