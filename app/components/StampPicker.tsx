"use client";

import { useEffect, useState } from "react";
import { FurikaeriStampEmoji } from "@/types";
import { 振り返りを保存, 振り返り一覧を取得 } from "@/lib/localStorage";

// ============================================================
// 振り返りスタンプピッカー
// ============================================================

const STAMPS: { emoji: FurikaeriStampEmoji; label: string }[] = [
  { emoji: "😊", label: "学べた" },
  { emoji: "😤", label: "くやしい" },
  { emoji: "🤔", label: "なぜ？" },
  { emoji: "💪", label: "またがんばる" },
];

export default function StampPicker() {
  const [selected, setSelected] = useState<FurikaeriStampEmoji | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const list = 振り返り一覧を取得();
    const todayEntry = list.find((e) => e.date === today);
    if (todayEntry) {
      setSelected(todayEntry.stamp);
      setSaved(true);
    }
  }, []);

  const handleSelect = (stamp: FurikaeriStampEmoji, label: string) => {
    setSelected(stamp);
    振り返りを保存(stamp, label);
    setSaved(true);
  };

  return (
    <div className="card-neo mb-4">
      <p className="text-sm font-bold mb-1">きょうの ふりかえり 📝</p>
      <p className="text-xs text-gray-500 mb-3">
        {saved ? "きろくずみ！また明日もがんばろう 🌟" : "きょうはどんな気分だった？"}
      </p>
      <div className="grid grid-cols-4 gap-2">
        {STAMPS.map(({ emoji, label }) => {
          const isActive = selected === emoji;
          return (
            <button
              key={emoji}
              onClick={() => handleSelect(emoji, label)}
              className="flex flex-col items-center py-3 rounded-2xl font-bold transition-all"
              style={{
                backgroundColor: isActive ? "var(--color-primary)" : "#F5F5F5",
                border: `3px solid ${isActive ? "var(--color-border)" : "#DDD"}`,
                transform: isActive ? "scale(1.05)" : "scale(1)",
              }}
              aria-label={label}
            >
              <span className="text-2xl">{emoji}</span>
              <span className="text-xs mt-1 text-gray-700">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
