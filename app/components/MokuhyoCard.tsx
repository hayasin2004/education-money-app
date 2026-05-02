"use client";

import { useEffect, useState } from "react";
import { Mokuhyo } from "@/types";
import { 目標一覧を取得, 目標を保存, 目標を削除 } from "@/lib/localStorage";

// ============================================================
// 目標設定カード（NeoPop風プログレスバー付き）
// ============================================================

function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const achieved = pct >= 100;
  return (
    <div className="mt-2">
      <div
        className="relative w-full rounded-full overflow-hidden"
        style={{
          height: "14px",
          backgroundColor: "#EBEBEB",
          border: "2px solid var(--color-border)",
        }}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            backgroundColor: achieved ? "var(--color-success)" : "var(--color-primary)",
          }}
        />
        {achieved && (
          <span
            className="absolute inset-0 flex items-center justify-center text-xs font-bold"
            style={{ color: "white", fontSize: "9px" }}
          >
            たっせい！🎉
          </span>
        )}
      </div>
      <p className="text-xs text-gray-500 mt-1 text-right tabular-nums">
        {value.toLocaleString("ja-JP")} / {max.toLocaleString("ja-JP")} 円（{Math.floor(pct)}%）
      </p>
    </div>
  );
}

export default function MokuhyoCard({ currentZandaka }: { currentZandaka: number }) {
  const [mokuhyoList, setMokuhyoList] = useState<Mokuhyo[]>([]);
  const [nani, setNani] = useState("");
  const [gaku, setGaku] = useState("");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    setMokuhyoList(目標一覧を取得());
  }, []);

  const handleAdd = () => {
    const namae = nani.trim();
    const mokuhyoGaku = parseInt(gaku, 10);
    if (!namae || isNaN(mokuhyoGaku) || mokuhyoGaku <= 0) return;
    const added = 目標を保存({ nani: namae, mokuhyoGaku });
    setMokuhyoList((prev) => [...prev, added]);
    setNani("");
    setGaku("");
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    目標を削除(id);
    setMokuhyoList((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div className="card-neo mb-4">
      <div className="flex justify-between items-center mb-3">
        <p className="text-sm font-bold">🎯 もくひょう</p>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="text-xs font-bold px-3 py-1 rounded-full"
          style={{
            backgroundColor: showForm ? "#F5F5F5" : "var(--color-primary)",
            border: "2px solid var(--color-border)",
          }}
        >
          {showForm ? "✕ とじる" : "＋ ついか"}
        </button>
      </div>

      {/* 追加フォーム */}
      {showForm && (
        <div
          className="mb-3 p-3 rounded-xl space-y-2"
          style={{ backgroundColor: "#FAFAFA", border: "2px solid #EEE" }}
        >
          <input
            type="text"
            value={nani}
            onChange={(e) => setNani(e.target.value)}
            placeholder="なにを買いたい？（例: ゲーム）"
            className="w-full px-3 py-2 rounded-lg text-sm font-bold"
            style={{ border: "2px solid #DDD", backgroundColor: "white", outline: "none" }}
          />
          <div className="flex gap-2">
            <input
              type="number"
              value={gaku}
              onChange={(e) => setGaku(e.target.value)}
              placeholder="金額（円）"
              className="flex-1 px-3 py-2 rounded-lg text-sm font-bold"
              style={{ border: "2px solid #DDD", backgroundColor: "white", outline: "none" }}
              min="1"
            />
            <button
              onClick={handleAdd}
              className="px-4 py-2 rounded-lg font-bold text-sm"
              style={{
                backgroundColor: "var(--color-success)",
                color: "white",
                border: "2px solid var(--color-border)",
              }}
            >
              保存
            </button>
          </div>
        </div>
      )}

      {/* 目標一覧 */}
      {mokuhyoList.length === 0 ? (
        <p className="text-center text-sm text-gray-400 py-4">
          もくひょうを せっていしよう！
        </p>
      ) : (
        <div className="space-y-3">
          {mokuhyoList.map((m) => (
            <div
              key={m.id}
              className="p-3 rounded-xl"
              style={{ backgroundColor: "#FAFAFA", border: "2px solid #EEE" }}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-bold text-sm">{m.nani}</p>
                  <p className="text-xs text-gray-500 tabular-nums">
                    もくひょう: {m.mokuhyoGaku.toLocaleString("ja-JP")} 円
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(m.id)}
                  className="w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ml-2"
                  style={{ backgroundColor: "#FFE5E5", border: "1.5px solid #FF6B6B", color: "#FF6B6B" }}
                >
                  ×
                </button>
              </div>
              <ProgressBar value={currentZandaka} max={m.mokuhyoGaku} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
