"use client";

import { useEffect, useState } from "react";
import { YosokuEntry, YosokuSentaku } from "@/types";
import {
  今日の予測を取得,
  予測を保存,
  予測一覧を取得,
  予測を答え合わせ,
} from "@/lib/localStorage";

// ============================================================
// 明日の予測ゲームコンポーネント
// 毎日1回「明日の株は？」を予測 → 翌日答え合わせ
// ============================================================

const SENTAKU_OPTIONS: { value: YosokuSentaku; label: string; emoji: string; color: string }[] = [
  { value: "あがる",     label: "あがる",     emoji: "📈", color: "#E8F5E9" },
  { value: "さがる",     label: "さがる",     emoji: "📉", color: "#FFEBEE" },
  { value: "かわらない", label: "かわらない", emoji: "➡️", color: "#FFF8E1" },
];

// 前日のエントリを取得（答え合わせ対象）
function getYesterdayEntry(list: YosokuEntry[]): YosokuEntry | null {
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  return list.find((e) => e.yosokuDate === yesterday && e.jissai === null) ?? null;
}

// ---- streak ヘルパー（SSR セーフ） ----
function loadStreak(): number {
  if (typeof window === "undefined") return 0;
  return parseInt(localStorage.getItem("yosoku_streak") ?? "0", 10);
}
function saveStreak(n: number): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("yosoku_streak", String(n));
}

// ---- 株価配列からトレンドヒント文字列を生成 ----
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function buildTrendHint(prices: number[]): string {
  if (prices.length < 2) return "";
  const recent = prices.slice(-3);
  const allUp   = recent.every((p, i) => i === 0 || p >= recent[i - 1]);
  const allDown  = recent.every((p, i) => i === 0 || p <= recent[i - 1]);
  const lastDiff = recent[recent.length - 1] - recent[recent.length - 2];

  if (recent.length >= 3 && allUp)   return "📈 3にち れんぞくで あがってるよ！";
  if (recent.length >= 3 && allDown) return "📉 3にち れんぞくで さがってるよ！";
  if (lastDiff > 0)                  return "📈 きのうは あがったよ！";
  if (lastDiff < 0)                  return "📉 きのうは さがったよ！";
  return "➡️ よこばいが つづいてるよ";
}

export default function YosokuGame() {
  const [todayEntry, setTodayEntry] = useState<YosokuEntry | null>(null);
  const [yesterdayEntry, setYesterdayEntry] = useState<YosokuEntry | null>(null);
  const [selected, setSelected] = useState<YosokuSentaku | null>(null);
  const [riyuu, setRiyuu] = useState("");
  const [kotaeMae, setKotaeMae] = useState<YosokuSentaku | null>(null);
  const [history, setHistory] = useState<YosokuEntry[]>([]);
  const [mounted, setMounted] = useState(false);
  // ---- 追加ステート ----
  const [streak, setStreak] = useState(0);
  const [trendHint, setTrendHint] = useState("");
  const [animatingBtn, setAnimatingBtn] = useState<YosokuSentaku | null>(null);

  useEffect(() => {
    const list = 予測一覧を取得();
    const today = 今日の予測を取得();
    const yesterday = getYesterdayEntry(list);
    setTodayEntry(today);
    setYesterdayEntry(yesterday);
    setHistory(list.filter((e) => e.jissai !== null).slice(0, 5));
    setStreak(loadStreak());
    fetchTrendHint();
    setMounted(true);
  }, []);

  // ---- 株価 API からトレンドヒントを取得 ----
  async function fetchTrendHint() {
    try {
      const res = await fetch("/api/株価");
      if (!res.ok) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data: any = await res.json();

      // レスポンス形式が複数あり得るため柔軟にパース
      let prices: number[] = [];
      if (Array.isArray(data.prices)) {
        prices = data.prices.map(Number);
      } else if (Array.isArray(data.history)) {
        prices = data.history.map((h: { price?: number; close?: number }) =>
          h.price ?? h.close ?? 0
        );
      } else if (typeof data.price === "number" && typeof data.previousClose === "number") {
        prices = [data.previousClose, data.price];
      }

      const hint = buildTrendHint(prices.filter(Boolean));
      if (hint) setTrendHint(hint);
    } catch {
      // ヒント取得失敗は無視（UI に影響させない）
    }
  }

  if (!mounted) return null;

  // ---- 予測ボタン選択（バウンスアニメーション付き） ----
  function handleSelect(value: YosokuSentaku) {
    setSelected(value);
    setAnimatingBtn(value);
    setTimeout(() => setAnimatingBtn(null), 500);
  }

  // ---- 予測を送信 ----
  function handleSubmit() {
    if (!selected) return;
    const entry = 予測を保存(selected, riyuu);
    setTodayEntry(entry);
  }

  // ---- 答え合わせ ----
  function handleKotae(jissai: YosokuSentaku) {
    if (!yesterdayEntry) return;
    予測を答え合わせ(yesterdayEntry.yosokuDate, jissai);
    const seikai = yesterdayEntry.sentaku === jissai;
    const newEntry = {
      ...yesterdayEntry,
      jissai,
      seikai,
      kakutokuPoints: seikai ? 10 : 1,
    };
    setKotaeMae(jissai);
    setYesterdayEntry(newEntry);
    setHistory((prev) => [newEntry, ...prev].slice(0, 5));
    // streak: 正解なら +1、はずれなら 0 にリセット
    const newStreak = seikai ? loadStreak() + 1 : 0;
    saveStreak(newStreak);
    setStreak(newStreak);
  }

  return (
    <div className="card-neo">
      <p className="text-sm font-bold mb-3">あしたの よそくゲーム 🎯</p>

      {/* ---- 連続正解ストリークバッジ（2連続以上で表示） ---- */}
      {streak >= 2 && (
        <div
          className="mb-3 px-3 py-2 rounded-xl text-center font-bold text-sm"
          style={{
            backgroundColor: "#FFF3CD",
            border: "3px solid #FFD600",
            boxShadow: "3px 3px 0px #000",
          }}
        >
          🔥 {streak}れんぞく せいかい！
        </div>
      )}

      {/* ---- 答え合わせセクション ---- */}
      {yesterdayEntry && yesterdayEntry.jissai === null && !kotaeMae && (
        <div
          className="mb-4 p-3 rounded-xl"
          style={{ backgroundColor: "#FFF8E1", border: "2px solid #FFD700" }}
        >
          <p className="text-xs font-bold text-gray-600 mb-1">📋 きのうの こたえあわせ</p>
          <p className="text-sm font-bold mb-2">
            あなたの よそく: {yesterdayEntry.sentaku === "あがる" ? "📈" : yesterdayEntry.sentaku === "さがる" ? "📉" : "➡️"}{" "}
            {yesterdayEntry.sentaku}
          </p>
          <p className="text-xs text-gray-500 mb-2">じっさいは どうだった？</p>
          <div className="flex gap-2">
            {SENTAKU_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleKotae(opt.value)}
                className="flex-1 py-2 rounded-xl text-xs font-bold text-center"
                style={{
                  backgroundColor: opt.color,
                  border: "2px solid #DDD",
                }}
              >
                {opt.emoji} {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ---- 答え合わせ結果 ---- */}
      {yesterdayEntry?.jissai !== null && yesterdayEntry?.jissai !== undefined && kotaeMae && (
        <div
          className="mb-4 p-3 rounded-xl text-center"
          style={{
            backgroundColor: yesterdayEntry.seikai ? "#E8F5E9" : "#FFF8E1",
            border: "2px solid " + (yesterdayEntry.seikai ? "#00C851" : "#FFD700"),
          }}
        >
          {yesterdayEntry.seikai ? (
            <>
              <p className="text-xl font-bold">🎉 せいかい！</p>
              <p className="text-sm text-gray-600">+10pt かくとく！</p>
            </>
          ) : (
            <>
              <p className="text-xl font-bold">😅 おしい！</p>
              <p className="text-sm text-gray-600">まなびポイント +1pt かくとく！</p>
            </>
          )}
        </div>
      )}

      {/* ---- 今日の予測フォーム ---- */}
      {!todayEntry ? (
        <div className="space-y-3">
          <div className="text-center">
            <p className="text-xs text-gray-500">あしたの かぶは どうなる？</p>
          </div>

          {/* 予測ボタン（選択時バウンスアニメーション） */}
          <div className="flex gap-2">
            {SENTAKU_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleSelect(opt.value)}
                className={[
                  "flex-1 py-3 rounded-xl font-bold text-center transition-all",
                  animatingBtn === opt.value ? "animate-bounce" : "",
                ].join(" ")}
                style={{
                  backgroundColor: selected === opt.value ? opt.color : "#F5F5F5",
                  border: "3px solid " + (selected === opt.value ? "var(--color-border)" : "#DDD"),
                  transform: selected === opt.value && animatingBtn !== opt.value ? "scale(1.05)" : "scale(1)",
                  boxShadow: selected === opt.value ? "3px 3px 0px #000" : "none",
                }}
              >
                <span className="block text-xl">{opt.emoji}</span>
                <span className="text-xs">{opt.label}</span>
              </button>
            ))}
          </div>

          {/* トレンドヒント（株価データがある場合のみ表示） */}
          {trendHint && (
            <div
              className="px-3 py-2 rounded-xl text-xs font-bold text-center"
              style={{
                backgroundColor: "#EEF2FF",
                border: "2px solid #A5B4FC",
                boxShadow: "2px 2px 0px #000",
              }}
            >
              💡 ヒント: {trendHint}
            </div>
          )}

          {selected && (
            <div className="space-y-2">
              <input
                type="text"
                value={riyuu}
                onChange={(e) => setRiyuu(e.target.value)}
                placeholder="りゆうを ひとこと（にゅうりょくしなくてもOK）"
                maxLength={30}
                className="w-full px-3 py-2 rounded-xl text-xs"
                style={{
                  border: "2px solid #DDD",
                  backgroundColor: "white",
                  outline: "none",
                }}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              />
              <button
                onClick={handleSubmit}
                className="w-full py-2.5 rounded-xl font-bold text-sm"
                style={{
                  backgroundColor: "var(--color-success)",
                  color: "white",
                  border: "3px solid var(--color-border)",
                }}
              >
                よそくする！🎯
              </button>
            </div>
          )}
        </div>
      ) : (
        // ---- 今日の予測済み表示 ----
        <div
          className="p-3 rounded-xl text-center"
          style={{ backgroundColor: "#E8F5E9", border: "2px solid #00C851" }}
        >
          <p className="text-xs text-gray-600 mb-1">✅ きょうの よそく</p>
          <p className="text-2xl font-bold">
            {todayEntry.sentaku === "あがる" ? "📈" : todayEntry.sentaku === "さがる" ? "📉" : "➡️"}
          </p>
          <p className="text-sm font-bold text-gray-700">{todayEntry.sentaku}</p>
          {todayEntry.riyuu && (
            <p className="text-xs text-gray-500 mt-1">「{todayEntry.riyuu}」</p>
          )}
          <p className="text-xs text-gray-400 mt-2">あしたの こたえあわせをおたのしみに！</p>
        </div>
      )}

      {/* ---- 予測履歴 ---- */}
      {history.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-bold text-gray-500 mb-2">📊 これまでの よそく</p>
          <div className="space-y-1.5">
            {history.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs"
                style={{
                  backgroundColor: entry.seikai ? "#E8F5E9" : "#FFEBEE",
                  border: "1.5px solid " + (entry.seikai ? "#00C851" : "#FF6B6B"),
                }}
              >
                <span>{entry.seikai ? "⭕" : "❌"}</span>
                <span className="text-gray-500">{entry.yosokuDate}</span>
                <span className="font-bold">
                  {entry.sentaku === "あがる" ? "📈" : entry.sentaku === "さがる" ? "📉" : "➡️"}{" "}
                  → {entry.jissai === "あがる" ? "📈" : entry.jissai === "さがる" ? "📉" : "➡️"}
                </span>
                <span className="ml-auto font-bold text-gray-600">+{entry.kakutokuPoints}pt</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
