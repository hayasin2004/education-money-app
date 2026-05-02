"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 子ども名前を保存, 残高を保存, タスクを追加 } from "@/lib/localStorage";
import { STORAGE_KEYS } from "@/types";

// ============================================================
// オンボーディングウィザード（3ステップ）
// ============================================================

type Step = 1 | 2 | 3;

const STEP_LABELS: Record<Step, string> = {
  1: "なまえ",
  2: "おこづかい",
  3: "おてつだい",
};

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [kodomeName, setKodomeName] = useState("");
  const [okozukaiGaku, setOkozukaiGaku] = useState("");
  const [otetsudaiName, setOtetsudaiName] = useState("");
  const [otetsudaiPoints, setOtetsudaiPoints] = useState(30);
  const [error, setError] = useState("");
  const [finishing, setFinishing] = useState(false);

  // ---- ステップ進める ----
  function handleNext() {
    setError("");
    if (step === 1) {
      if (!kodomeName.trim()) {
        setError("なまえを にゅうりょくしてね！");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      const gaku = parseInt(okozukaiGaku, 10);
      if (isNaN(gaku) || gaku < 0) {
        setError("ただしい きんがくを にゅうりょくしてね！");
        return;
      }
      setStep(3);
    } else {
      handleFinish();
    }
  }

  // ---- 完了 ----
  function handleFinish() {
    setFinishing(true);
    const gaku = parseInt(okozukaiGaku, 10) || 0;

    // 子ども名前保存
    子ども名前を保存(kodomeName.trim());

    // 残高保存（使える残高にお小遣い、運用は0スタート）
    残高を保存(gaku, 0);

    // お手伝い保存（入力があれば）
    if (otetsudaiName.trim()) {
      タスクを追加({
        なまえ: otetsudaiName.trim(),
        points: otetsudaiPoints,
        kurikaeshi: "まいにち",
        kanryou: false,
        kanryouNiji: null,
        yuukou: true,
      });
    }

    // オンボーディング完了フラグ
    localStorage.setItem(STORAGE_KEYS.ONBOARDING, "true");

    router.push("/");
  }

  // ---- 進捗バー ----
  const progressPct = ((step - 1) / 2) * 100;

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-8"
      style={{ backgroundColor: "var(--color-base)" }}
    >
      {/* ヘッダー */}
      <div className="w-full max-w-sm mb-8 text-center">
        <span className="text-5xl mb-3 block">📓</span>
        <h1 className="text-2xl font-bold">おうえんノート</h1>
        <p className="text-sm text-gray-500 mt-1">はじめの せっていをしよう！</p>
      </div>

      {/* プログレスバー */}
      <div className="w-full max-w-sm mb-6">
        <div className="flex justify-between mb-2">
          {([1, 2, 3] as Step[]).map((s) => (
            <div key={s} className="flex flex-col items-center gap-1">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all"
                style={{
                  backgroundColor: s <= step ? "var(--color-success)" : "#E0E0E0",
                  color: s <= step ? "white" : "#999",
                  border: "3px solid " + (s <= step ? "var(--color-border)" : "#CCC"),
                }}
              >
                {s <= step ? (s < step ? "✓" : s) : s}
              </div>
              <span className="text-xs text-gray-500 font-bold">{STEP_LABELS[s]}</span>
            </div>
          ))}
        </div>
        <div
          className="w-full h-2 rounded-full overflow-hidden"
          style={{ backgroundColor: "#E0E0E0" }}
        >
          <div
            className="h-2 rounded-full transition-all duration-500"
            style={{
              width: `${progressPct}%`,
              backgroundColor: "var(--color-success)",
            }}
          />
        </div>
      </div>

      {/* カード */}
      <div className="card-neo w-full max-w-sm">
        {/* ---- Step 1: 名前 ---- */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="text-center">
              <span className="text-4xl block mb-2">👶</span>
              <h2 className="text-lg font-bold">だれのノートにする？</h2>
              <p className="text-sm text-gray-500 mt-1">こどもの なまえを おしえてね</p>
            </div>
            <input
              type="text"
              value={kodomeName}
              onChange={(e) => setKodomeName(e.target.value)}
              placeholder="例: たろう"
              maxLength={10}
              autoFocus
              className="w-full px-4 py-3 rounded-xl text-lg font-bold text-center"
              style={{
                border: "3px solid var(--color-border)",
                backgroundColor: "var(--color-white)",
                outline: "none",
              }}
              onKeyDown={(e) => e.key === "Enter" && handleNext()}
            />
          </div>
        )}

        {/* ---- Step 2: おこづかい ---- */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="text-center">
              <span className="text-4xl block mb-2">💴</span>
              <h2 className="text-lg font-bold">はじめのおこづかいはいくら？</h2>
              <p className="text-sm text-gray-500 mt-1">
                {kodomeName}ちゃんの スタートのおかね
              </p>
            </div>
            <div className="relative">
              <input
                type="number"
                value={okozukaiGaku}
                onChange={(e) => setOkozukaiGaku(e.target.value)}
                placeholder="0"
                min="0"
                autoFocus
                className="w-full px-4 py-3 rounded-xl text-lg font-bold text-center"
                style={{
                  border: "3px solid var(--color-border)",
                  backgroundColor: "var(--color-white)",
                  outline: "none",
                }}
                onKeyDown={(e) => e.key === "Enter" && handleNext()}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-500">
                円
              </span>
            </div>
            <div className="flex gap-2">
              {[500, 1000, 3000].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setOkozukaiGaku(String(amt))}
                  className="flex-1 py-2 rounded-xl text-sm font-bold transition-all"
                  style={{
                    backgroundColor:
                      okozukaiGaku === String(amt)
                        ? "var(--color-primary)"
                        : "#F5F5F5",
                    border: "2px solid " + (okozukaiGaku === String(amt) ? "var(--color-border)" : "#DDD"),
                  }}
                >
                  {amt.toLocaleString()}円
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ---- Step 3: お手伝い ---- */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="text-center">
              <span className="text-4xl block mb-2">🧹</span>
              <h2 className="text-lg font-bold">さいしょのおてつだいをきめよう！</h2>
              <p className="text-sm text-gray-500 mt-1">
                あとで かえることもできるよ
              </p>
            </div>
            <input
              type="text"
              value={otetsudaiName}
              onChange={(e) => setOtetsudaiName(e.target.value)}
              placeholder="例: ふろそうじ（スキップOK）"
              maxLength={20}
              autoFocus
              className="w-full px-4 py-3 rounded-xl text-sm font-bold"
              style={{
                border: "3px solid var(--color-border)",
                backgroundColor: "var(--color-white)",
                outline: "none",
              }}
              onKeyDown={(e) => e.key === "Enter" && handleNext()}
            />
            {otetsudaiName.trim() && (
              <div className="flex items-center gap-2">
                <label className="text-sm font-bold text-gray-600 whitespace-nowrap">
                  ポイント:
                </label>
                <input
                  type="number"
                  value={otetsudaiPoints}
                  onChange={(e) => setOtetsudaiPoints(Number(e.target.value))}
                  min="1"
                  max="999"
                  className="w-24 px-3 py-2 rounded-xl text-sm font-bold text-center"
                  style={{
                    border: "2px solid var(--color-border)",
                    backgroundColor: "var(--color-white)",
                    outline: "none",
                  }}
                />
                <span className="text-sm font-bold text-gray-500">pt</span>
              </div>
            )}
            <div className="flex gap-2 flex-wrap">
              {["ふろそうじ", "はいぜん", "へやのかたづけ"].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setOtetsudaiName(preset)}
                  className="px-3 py-1.5 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor:
                      otetsudaiName === preset
                        ? "var(--color-primary)"
                        : "#F5F5F5",
                    border: "2px solid " + (otetsudaiName === preset ? "var(--color-border)" : "#DDD"),
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* エラー */}
        {error && (
          <p className="text-red-500 text-sm font-bold text-center mt-2">{error}</p>
        )}

        {/* ナビゲーション */}
        <div className="flex gap-3 mt-6">
          {step > 1 && (
            <button
              onClick={() => { setError(""); setStep((s) => (s - 1) as Step); }}
              className="flex-1 py-3 rounded-xl font-bold text-sm"
              style={{
                backgroundColor: "#F5F5F5",
                border: "3px solid #DDD",
              }}
            >
              ← もどる
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={finishing}
            className="flex-1 py-3 rounded-xl font-bold text-sm transition-all"
            style={{
              backgroundColor: "var(--color-success)",
              color: "white",
              border: "3px solid var(--color-border)",
              opacity: finishing ? 0.7 : 1,
            }}
          >
            {finishing
              ? "しゅんかん..."
              : step === 3
              ? otetsudaiName.trim()
                ? "🎉 はじめる！"
                : "スキップしてはじめる →"
              : "つぎへ →"}
          </button>
        </div>
      </div>

      {/* フッター余白 */}
      <div className="h-8" />
    </div>
  );
}
