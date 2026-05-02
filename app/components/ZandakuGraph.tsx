"use client";

import { useEffect, useState } from "react";
import { ZandakuHistoryEntry } from "@/types";
import { 残高履歴を取得 } from "@/lib/localStorage";

// ============================================================
// 残高グラフ — 過去30日の運用残高推移（ライブラリ不要SVG）
// ============================================================

function buildLast30Days(): ZandakuHistoryEntry[] {
  const result: ZandakuHistoryEntry[] = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    result.push({
      date: d.toISOString().slice(0, 10),
      unyou: 0,
      tsukaeru: 0,
    });
  }
  return result;
}

export default function ZandakuGraph() {
  const [entries, setEntries] = useState<ZandakuHistoryEntry[]>([]);

  useEffect(() => {
    const history = 残高履歴を取得();
    const historyMap = new Map(history.map((e) => [e.date, e]));
    const scaffold = buildLast30Days();

    // 最後に確認できた値を前方補完
    let lastUnyou = 3000;
    let lastTsukaeru = 1200;
    const filled = scaffold.map((slot) => {
      const found = historyMap.get(slot.date);
      if (found) {
        lastUnyou = found.unyou;
        lastTsukaeru = found.tsukaeru;
        return found;
      }
      return { ...slot, unyou: lastUnyou, tsukaeru: lastTsukaeru };
    });
    setEntries(filled);
  }, []);

  if (entries.length === 0) return null;

  // SVG描画領域
  const W = 320;
  const H = 120;
  const PAD = { top: 12, right: 12, bottom: 24, left: 44 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const unyouValues = entries.map((e) => e.unyou);
  const minV = Math.min(...unyouValues);
  const maxV = Math.max(...unyouValues);
  const range = maxV - minV || 1;

  function xOf(i: number) {
    return PAD.left + (i / (entries.length - 1)) * innerW;
  }
  function yOf(v: number) {
    return PAD.top + innerH - ((v - minV) / range) * innerH;
  }

  const points = entries.map((e, i) => `${xOf(i)},${yOf(e.unyou)}`).join(" ");
  const areaPoints = [
    `${xOf(0)},${PAD.top + innerH}`,
    ...entries.map((e, i) => `${xOf(i)},${yOf(e.unyou)}`),
    `${xOf(entries.length - 1)},${PAD.top + innerH}`,
  ].join(" ");

  // Y軸ラベル（上限・下限のみ）
  const fmt = (v: number) =>
    v >= 10000
      ? `${(v / 10000).toFixed(1)}万`
      : `${v.toLocaleString("ja-JP")}`;

  // 週区切り（7日ごと）のX目盛り
  const xTicks: number[] = [];
  for (let i = 0; i < entries.length; i += 7) xTicks.push(i);

  const lastEntry = entries[entries.length - 1];
  const firstEntry = entries[0];
  const diff = lastEntry.unyou - firstEntry.unyou;
  const diffSign = diff >= 0 ? "+" : "";
  const diffColor = diff >= 0 ? "#00C851" : "#FF4444";

  return (
    <div className="card-neo mb-4">
      <div className="flex justify-between items-center mb-2">
        <p className="text-sm font-bold">📈 残高グラフ（30日）</p>
        <span
          className="text-xs font-bold px-2 py-0.5 rounded-full"
          style={{ color: diffColor, backgroundColor: diff >= 0 ? "#F0FFF4" : "#FFF0F0", border: `1.5px solid ${diffColor}` }}
        >
          {diffSign}{diff.toLocaleString("ja-JP")}円
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        style={{ display: "block", overflow: "visible" }}
        aria-label="過去30日の運用残高グラフ"
      >
        {/* グリッド線 */}
        <line
          x1={PAD.left} y1={PAD.top}
          x2={PAD.left} y2={PAD.top + innerH}
          stroke="#E0E0E0" strokeWidth="1"
        />
        <line
          x1={PAD.left} y1={PAD.top + innerH}
          x2={PAD.left + innerW} y2={PAD.top + innerH}
          stroke="#E0E0E0" strokeWidth="1"
        />
        {/* 横グリッド（中央） */}
        <line
          x1={PAD.left} y1={PAD.top + innerH / 2}
          x2={PAD.left + innerW} y2={PAD.top + innerH / 2}
          stroke="#F0F0F0" strokeWidth="1" strokeDasharray="4,4"
        />

        {/* X軸目盛り（週ごと） */}
        {xTicks.map((i) => {
          const dateStr = entries[i]?.date ?? "";
          const mmdd = dateStr.slice(5).replace("-", "/");
          return (
            <text
              key={i}
              x={xOf(i)}
              y={H - 4}
              textAnchor="middle"
              fontSize="8"
              fill="#9E9E9E"
            >
              {mmdd}
            </text>
          );
        })}

        {/* Y軸ラベル */}
        <text x={PAD.left - 4} y={PAD.top + 4} textAnchor="end" fontSize="8" fill="#9E9E9E">{fmt(maxV)}</text>
        <text x={PAD.left - 4} y={PAD.top + innerH + 4} textAnchor="end" fontSize="8" fill="#9E9E9E">{fmt(minV)}</text>

        {/* エリア塗り */}
        <polygon
          points={areaPoints}
          fill="rgba(255, 214, 0, 0.18)"
        />

        {/* 折れ線 */}
        <polyline
          points={points}
          fill="none"
          stroke="#FFD600"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* 最新ポイント */}
        <circle
          cx={xOf(entries.length - 1)}
          cy={yOf(lastEntry.unyou)}
          r="4"
          fill="#FFD600"
          stroke="#1A1A1A"
          strokeWidth="2"
        />
      </svg>

      <p className="text-xs text-gray-500 text-right mt-1 tabular-nums">
        きょう: {lastEntry.unyou.toLocaleString("ja-JP")}円
      </p>
    </div>
  );
}
