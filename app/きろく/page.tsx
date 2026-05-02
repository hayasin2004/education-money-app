"use client";

import { useEffect, useState } from "react";
import { FurikaeriKiroku } from "@/types";
import { 振り返り一覧を取得 } from "@/lib/localStorage";
import StampPicker from "@/app/components/StampPicker";

// ============================================================
// きろくページ — 振り返りスタンプ履歴
// ============================================================

function StampBadge({ stamp }: { stamp: string }) {
  return (
    <span
      className="inline-flex items-center justify-center w-10 h-10 rounded-full text-xl"
      style={{ backgroundColor: "var(--color-primary)", border: "2px solid var(--color-border)" }}
    >
      {stamp}
    </span>
  );
}

export default function きろくPage() {
  const [list, setList] = useState<FurikaeriKiroku[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setList(振り返り一覧を取得());
    setMounted(true);
  }, []);

  const handleStampSaved = () => {
    setList(振り返り一覧を取得());
  };

  return (
    <div className="pb-24">
      {/* ヘッダー */}
      <header
        className="sticky top-0 z-10 flex items-center px-4 py-3 gap-3"
        style={{
          backgroundColor: "var(--color-primary)",
          borderBottom: "var(--border-strong)",
        }}
      >
        <a href="/" style={{ textDecoration: "none", fontSize: "1.25rem" }}>←</a>
        <h1 className="text-lg font-bold">きろく 📋</h1>
      </header>

      <main className="px-4 pt-4">
        {/* 今日の振り返り */}
        <div onClick={handleStampSaved}>
          <StampPicker />
        </div>

        {/* 履歴一覧 */}
        <div className="card-neo">
          <p className="text-sm font-bold mb-3">ふりかえりの きろく</p>

          {!mounted ? (
            <div className="animate-pulse space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-gray-200 rounded-xl" />
              ))}
            </div>
          ) : list.length === 0 ? (
            <p className="text-center text-sm text-gray-400 py-6">
              まだきろくがないよ。<br />今日のふりかえりをしてみよう！
            </p>
          ) : (
            <div className="space-y-2">
              {list.map((entry) => {
                const dateObj = new Date(entry.date);
                const mmdd = `${dateObj.getMonth() + 1}/${dateObj.getDate()}`;
                const youbi = ["日", "月", "火", "水", "木", "金", "土"][dateObj.getDay()];
                return (
                  <div
                    key={entry.id}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl"
                    style={{ backgroundColor: "#FAFAFA", border: "2px solid #EEE" }}
                  >
                    <StampBadge stamp={entry.stamp} />
                    <div className="flex-1">
                      <p className="font-bold text-sm">{entry.label}</p>
                      <p className="text-xs text-gray-500 tabular-nums">
                        {mmdd}（{youbi}）
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
