"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KabukaData, STORAGE_KEYS, Otetsudai } from "@/types";
import {
  残高を取得,
  残高を保存,
  タスク一覧を取得,
  設定を取得,
  残高履歴を記録,
} from "@/lib/localStorage";
import ZandakuGraph from "@/app/components/ZandakuGraph";
import StampPicker from "@/app/components/StampPicker";
import KaraGrowth from "@/app/components/KaraGrowth";
import YosokuGame from "@/app/components/YosokuGame";

// ============================================================
// 型定義（ページ内）
// ============================================================
interface CalcResult {
  新残高: number;
  変動額: number;
  変動率: number;
  リミッター適用: boolean;
}

// ============================================================
// モックデータ（API未接続時のフォールバック）
// ============================================================
const MOCK_KABUKA: KabukaData = {
  symbol: "N225",
  なまえ: "日経平均株価",
  kakaく: 38420,
  zentsuhi: 37948,
  hendouritsu: 1.24,
  hendougaku: 472,
  hokouType: "あがった",
  hyoujou: "😊",
  kodomomessage: "きのうより あがったよ！",
  koushinhiji: new Date().toISOString(),
  cache: false,
};

// ============================================================
// ユーティリティ
// ============================================================
function formatKabuka(value: number | null): string {
  if (value === null) return "---";
  return value.toLocaleString("ja-JP") + " 円";
}

function formatHendou(rate: number, gaku: number): string {
  const sign = rate >= 0 ? "▲" : "▼";
  const absRate = Math.abs(rate).toFixed(2);
  const absGaku = Math.abs(gaku).toLocaleString("ja-JP");
  return `${sign} ${absRate}%（${absGaku}円）`;
}

function getHendouColor(type: string): string {
  if (type === "あがった") return "text-green-600";
  if (type === "さがった") return "text-red-500";
  return "text-gray-500";
}

// ============================================================
// サブコンポーネント: 株価カード
// ============================================================
function KabukaCard({
  data,
  loading,
}: {
  data: KabukaData | null;
  loading: boolean;
}) {
  if (loading) {
    return (
      <div className="card-neo mb-4 animate-pulse">
        <p className="text-sm text-gray-400 mb-3 font-bold">
          きょうの かぶのようす
        </p>
        <div className="flex flex-col items-center py-4 gap-3">
          <div className="w-20 h-20 bg-gray-200 rounded-full" />
          <div className="w-32 h-6 bg-gray-200 rounded" />
          <div className="w-48 h-4 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  const d = data ?? MOCK_KABUKA;

  return (
    <div className="card-neo mb-4 bg-yellow-50">
      <p className="text-sm font-bold text-gray-600 mb-3">
        きょうの かぶのようす
      </p>
      <div className="flex flex-col items-center py-2 gap-2">
        <span
          className="text-7xl animate-float"
          role="img"
          aria-label={
            d.hyoujou === "😊"
              ? "うれしい"
              : d.hyoujou === "😟"
              ? "かなしい"
              : "ふつう"
          }
        >
          {d.hyoujou}
        </span>
        <p className="font-bold text-lg text-gray-700">{d.なまえ}</p>
        <p
          className={`font-bold text-2xl tabular-nums ${getHendouColor(
            d.hokouType
          )}`}
        >
          {formatHendou(d.hendouritsu, d.hendougaku)}
        </p>
        <p className="text-gray-500 text-sm tabular-nums">
          {formatKabuka(d.kakaく)}
        </p>
        <div
          className="mt-2 px-4 py-2 rounded-full text-sm font-bold"
          style={{
            backgroundColor: "var(--color-primary)",
            border: "2px solid var(--color-border)",
          }}
        >
          {d.kodomomessage}
        </div>
        {d.cache && (
          <p className="text-xs text-gray-400 mt-1">
            ※ キャッシュデータを表示しています
          </p>
        )}
      </div>
    </div>
  );
}

// ============================================================
// サブコンポーネント: 残高カード
// ============================================================
function ZandakaCard({
  tsukaeru,
  unyou,
  kyouNoUgoki,
  hokouType,
  limitterTekiyou,
}: {
  tsukaeru: number;
  unyou: number;
  kyouNoUgoki: number;
  hokouType: string;
  limitterTekiyou: boolean;
}) {
  return (
    <div
      className="card-neo mb-4"
      style={{ backgroundColor: "var(--color-primary)" }}
    >
      <p className="text-sm font-bold mb-3">たろうの おかね</p>
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="font-bold">つかえるおかね</span>
          <span className="font-bold text-xl tabular-nums">
            {tsukaeru.toLocaleString("ja-JP")} 円
          </span>
        </div>
        <div
          className="w-full h-px"
          style={{ backgroundColor: "var(--color-border)", opacity: 0.3 }}
        />
        <div className="flex justify-between items-center">
          <span className="text-sm font-bold text-gray-700">うんようちゅう</span>
          <span className="text-sm font-bold tabular-nums">
            {unyou.toLocaleString("ja-JP")} 円
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-bold text-gray-700">
            きょうの うごき
            {limitterTekiyou && (
              <span className="ml-1 text-xs text-orange-500">🛡️</span>
            )}
          </span>
          <span
            className={`text-sm font-bold tabular-nums ${getHendouColor(
              hokouType
            )}`}
          >
            {kyouNoUgoki >= 0 ? "+" : ""}
            {kyouNoUgoki.toLocaleString("ja-JP")} 円
          </span>
        </div>
        {/* キャラクター育成 */}
        <div
          className="w-full h-px mt-1"
          style={{ backgroundColor: "var(--color-border)", opacity: 0.3 }}
        />
        <KaraGrowth />
      </div>
    </div>
  );
}

// ============================================================
// サブコンポーネント: お手伝いプレビュー
// ============================================================
function OtetsudaiPreviewCard({ items }: { items: Otetsudai[] }) {
  const yuukouItems = items.filter((i) => i.yuukou);
  const kanryouCount = yuukouItems.filter((i) => i.kanryou).length;

  return (
    <div className="card-neo mb-4">
      <div className="flex justify-between items-center mb-3">
        <p className="text-sm font-bold">きょうの がんばり</p>
        <span
          className="text-xs font-bold px-2 py-1 rounded-full"
          style={{
            backgroundColor: "var(--color-success)",
            color: "white",
            border: "2px solid var(--color-border)",
          }}
        >
          {kanryouCount}/{yuukouItems.length} かんりょう
        </span>
      </div>
      <div className="space-y-2 mb-3">
        {yuukouItems.slice(0, 3).map((item) => (
          <div
            key={item.id}
            className="flex justify-between items-center py-2 px-3 rounded-lg"
            style={{
              backgroundColor: item.kanryou ? "#F0FFF4" : "#FAFAFA",
              border:
                "2px solid " + (item.kanryou ? "#00C851" : "#E0E0E0"),
            }}
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">{item.kanryou ? "✅" : "☐"}</span>
              <span
                className={`text-sm font-bold ${
                  item.kanryou ? "line-through text-gray-400" : ""
                }`}
              >
                {item.なまえ}
              </span>
            </div>
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: "var(--color-primary)",
                border: "1px solid var(--color-border)",
              }}
            >
              +{item.points}pt
            </span>
          </div>
        ))}
        {yuukouItems.length === 0 && (
          <p className="text-center text-sm text-gray-400 py-2">
            タスクがありません
          </p>
        )}
      </div>
      <a
        href="/がんばりリスト"
        className="btn-neo btn-neo--secondary w-full text-center text-sm"
        style={{ display: "block" }}
      >
        がんばりリストをみる →
      </a>
    </div>
  );
}


// ============================================================
// メインページ: きょうのノート
// ============================================================
export default function ホームページ() {
  const router = useRouter();
  const [kabukaData, setKabukaData] = useState<KabukaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tsukaeru, setTsukaeru] = useState(1200);
  const [unyou, setUnyou] = useState(3000);
  const [kyouNoUgoki, setKyouNoUgoki] = useState(0);
  const [limitterTekiyou, setLimitterTekiyou] = useState(false);
  const [otetsudaiItems, setOtetsudaiItems] = useState<Otetsudai[]>([]);
  const [kaisestu, setKaisestu] = useState<{ kasetsu: string; emoji: string } | null>(null);

  useEffect(() => {
    // オンボーディング未完了なら /onboarding にリダイレクト
    const onboardingDone = localStorage.getItem(STORAGE_KEYS.ONBOARDING);
    if (!onboardingDone) {
      router.replace("/onboarding");
      return;
    }

    // localStorage から残高・タスク・設定を取得
    const { tsukaeru: t, unyou: u } = 残高を取得();
    setTsukaeru(t);
    setUnyou(u);
    setOtetsudaiItems(タスク一覧を取得());

    const 設定 = 設定を取得();

    async function 株価と計算を実行() {
      try {
        // Step 1: 株価API
        const kabukaRes = await fetch(
          `/api/株価?symbol=${encodeURIComponent(設定.symbol)}`
        );
        if (!kabukaRes.ok) throw new Error("株価APIエラー");
        const kabukaJson = await kabukaRes.json();

        const kabuka: KabukaData = kabukaJson.success && kabukaJson.データ
          ? kabukaJson.データ
          : MOCK_KABUKA;

        setKabukaData(kabuka);

        // Step 2: 計算API（運用残高に適用）
        const calcRes = await fetch("/api/計算", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            残高: u,
            騰落率: kabuka.hendouritsu,
            リミッター: 設定.limitter,
          }),
        });

        if (!calcRes.ok) throw new Error("計算APIエラー");
        const calcJson: { success: boolean } & CalcResult = await calcRes.json();

        if (calcJson.success) {
          const { 新残高, 変動額, リミッター適用 } = calcJson;
          setKyouNoUgoki(変動額);
          setLimitterTekiyou(リミッター適用);
          // 運用残高を更新して保存
          setUnyou(新残高);
          残高を保存(t, 新残高);
          残高履歴を記録(新残高, t);
        } else {
          // 計算API失敗時は簡易計算
          const simpleUgoki = Math.round((u * kabuka.hendouritsu) / 100);
          setKyouNoUgoki(simpleUgoki);
        }
        // 解説API
        try {
          const kaisetsuRes = await fetch(
            `/api/解説?rate=${encodeURIComponent(kabuka.hendouritsu)}`
          );
          if (kaisetsuRes.ok) {
            const kJson = await kaisetsuRes.json();
            if (kJson.success) setKaisestu({ kasetsu: kJson.kasetsu, emoji: kJson.emoji });
          }
        } catch {
          // 解説失敗は無視
        }
      } catch {
        // APIが使えない場合はモックデータ
        setKabukaData(MOCK_KABUKA);
        const simpleUgoki = Math.round((u * MOCK_KABUKA.hendouritsu) / 100);
        setKyouNoUgoki(simpleUgoki);
      } finally {
        setLoading(false);
      }
    }

    株価と計算を実行();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // JSON-LD: SoftwareApplication 構造化データ
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "おうえんノート",
    applicationCategory: "EducationApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "JPY",
    },
    description:
      "お手伝いで稼いで、株に投資。日経平均と連動したお小遣い管理で、小学生がお金の動きを体感できる無料の学習アプリ。親子で金融教育を始めよう。",
    inLanguage: "ja",
  };

  return (
    <div className="pb-24">
      {/* 構造化データ (JSON-LD) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* ヘッダー */}
      <header
        className="sticky top-0 z-10 flex justify-between items-center px-4 py-3"
        style={{
          backgroundColor: "var(--color-primary)",
          borderBottom: "var(--border-strong)",
        }}
      >
        <h1 className="text-lg font-bold">おうえんノート 📓</h1>
        <a
          href="/みまもり"
          className="text-sm font-bold px-3 py-1.5 rounded-lg"
          style={{
            backgroundColor: "var(--color-white)",
            border: "var(--border-light)",
            boxShadow: "var(--shadow-sm)",
            textDecoration: "none",
            color: "var(--color-text-main)",
          }}
        >
          ⚙ せってい
        </a>
      </header>

      {/* メインコンテンツ */}
      <main className="px-4 pt-4">
        {/* 株価カード */}
        <KabukaCard data={kabukaData} loading={loading} />

        {/* 残高カード */}
        <ZandakaCard
          tsukaeru={tsukaeru}
          unyou={unyou}
          kyouNoUgoki={kyouNoUgoki}
          hokouType={kabukaData?.hokouType ?? "たいら"}
          limitterTekiyou={limitterTekiyou}
        />

        {/* お手伝いプレビュー */}
        <OtetsudaiPreviewCard items={otetsudaiItems} />

        {/* 予測ゲーム */}
        <div className="mb-4">
          <YosokuGame />
        </div>

        {/* なぜ動いた？解説 */}
        {kaisestu && (
          <div className="card-neo mb-4" style={{ backgroundColor: "#FFFDE7" }}>
            <p className="text-sm font-bold mb-2">
              {kaisestu.emoji} なぜ うごいたの？
            </p>
            <p className="text-sm leading-relaxed text-gray-700">{kaisestu.kasetsu}</p>
          </div>
        )}

        {/* 残高グラフ */}
        <ZandakuGraph />

        {/* 振り返りスタンプ */}
        <StampPicker />
      </main>
    </div>
  );
}
