"use client";

import { useEffect, useState } from "react";
import { タスク一覧を取得 } from "@/lib/localStorage";
import { Otetsudai } from "@/types";

// ============================================================
// 週次レポートコンポーネント
// ============================================================

// ── 週ユーティリティ ────────────────────────────────────────

/** 日付が属する週の月曜日を Date で返す */
function getMondayOf(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay(); // 0=日, 1=月, ..., 6=土
  const diff = day === 0 ? -6 : 1 - day; // 月曜へのオフセット
  d.setDate(d.getDate() + diff);
  return d;
}

/** N週前の週の開始日(月曜)と終了日(日曜)を YYYY-MM-DD で返す */
function getWeekRange(weeksAgo: number): { start: string; end: string } {
  const monday = getMondayOf(new Date());
  monday.setDate(monday.getDate() - weeksAgo * 7);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    start: monday.toISOString().slice(0, 10),
    end: sunday.toISOString().slice(0, 10),
  };
}

/** タスク一覧から、指定期間に kanryouNiji が含まれるものを集計する */
function aggregateWeek(
  tasks: Otetsudai[],
  start: string,
  end: string
): { count: number; points: number } {
  const matched = tasks.filter((t) => {
    if (!t.yuukou || !t.kanryouNiji) return false;
    const d = t.kanryouNiji.slice(0, 10);
    return d >= start && d <= end;
  });
  return {
    count: matched.length,
    points: matched.reduce((s, t) => s + t.points, 0),
  };
}

// localStorage キー: 週目標タスク数
const GOAL_STORAGE_KEY = "ouen-week-task-goal";
const DEFAULT_GOAL = 5;

// ── メインコンポーネント ────────────────────────────────────

export default function WeeklyReport() {
  const [tasks, setTasks] = useState<Otetsudai[]>([]);
  const [weekGoal, setWeekGoal] = useState(DEFAULT_GOAL);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTasks(タスク一覧を取得());
    const raw = localStorage.getItem(GOAL_STORAGE_KEY);
    if (raw !== null) setWeekGoal(Math.max(0, Number(raw)));
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // ── 4週分のデータを計算（左から: 3週前 → 2週前 → 1週前 → 今週）
  const weekData = [3, 2, 1, 0].map((weeksAgo) => {
    const { start, end } = getWeekRange(weeksAgo);
    const { count, points } = aggregateWeek(tasks, start, end);
    const label =
      weeksAgo === 0
        ? "こんしゅう"
        : weeksAgo === 1
        ? "1しゅうまえ"
        : weeksAgo === 2
        ? "2しゅうまえ"
        : "3しゅうまえ";
    return { weeksAgo, count, points, label };
  });

  const thisWeek = weekData[3]; // weeksAgo === 0
  const lastWeek = weekData[2]; // weeksAgo === 1
  const diff = thisWeek.count - lastWeek.count;

  const diffText =
    diff > 0
      ? `せんしゅうより ＋${diff}かい！🎉`
      : diff < 0
      ? `せんしゅうより ${Math.abs(diff)}かいすくない`
      : "せんしゅうと おなじくらい 👍";

  const achieveRate =
    weekGoal > 0 ? (thisWeek.count / weekGoal) * 100 : 0;
  const achieved = achieveRate >= 100;

  // ── SVG チャートパラメーター ──
  const W = 280;
  const H = 144;
  const PL = 28; // left (Y軸ラベル用)
  const PB = 26; // bottom (X軸ラベル用)
  const PT = 16; // top (カウントラベル用)
  const innerH = H - PB - PT;
  const innerW = W - PL;
  const barSlotW = innerW / 4;
  const barW = barSlotW * 0.56;
  const maxCount = Math.max(...weekData.map((w) => w.count), weekGoal, 1);
  const scale = innerH / maxCount;
  // Y軸目盛: 0, half, max
  const yTicks = [0, Math.round(maxCount / 2), maxCount];
  const goalY = PT + innerH - weekGoal * scale;

  const handleGoalChange = (v: number) => {
    const clamped = Math.max(0, Math.min(99, v));
    setWeekGoal(clamped);
    localStorage.setItem(GOAL_STORAGE_KEY, String(clamped));
  };

  return (
    <div className="card-neo">
      <p className="text-sm font-bold mb-3">📅 こんしゅうの まとめ</p>

      {/* 目標達成バッジ */}
      {achieved && (
        <div
          className="mb-3 px-3 py-2 rounded-xl text-center font-bold text-sm"
          style={{
            backgroundColor: "var(--color-primary)",
            border: "3px solid var(--color-border)",
            boxShadow: "3px 3px 0px #000",
          }}
        >
          🏆 もくひょうたっせい！ がんばったね！
        </div>
      )}

      {/* サマリーカード 2列 */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div
          className="text-center py-3 rounded-xl"
          style={{
            backgroundColor: "var(--color-white)",
            border: "3px solid var(--color-border)",
            boxShadow: "3px 3px 0px #000",
          }}
        >
          <p className="text-2xl font-bold tabular-nums">
            {thisWeek.count}
            <span className="text-sm font-normal ml-0.5">かい</span>
          </p>
          <p className="text-xs text-gray-600 mt-0.5">🤝 おてつだい</p>
        </div>

        <div
          className="text-center py-3 rounded-xl"
          style={{
            backgroundColor: "var(--color-white)",
            border: "3px solid var(--color-border)",
            boxShadow: "3px 3px 0px #000",
          }}
        >
          <p className="text-2xl font-bold tabular-nums">
            {thisWeek.points}
            <span className="text-sm font-normal ml-0.5">pt</span>
          </p>
          <p className="text-xs text-gray-600 mt-0.5">⭐ かくとくポイント</p>
        </div>
      </div>

      {/* 先週比較バナー */}
      <div
        className="mb-4 px-3 py-2 rounded-xl text-sm font-bold text-center"
        style={{
          backgroundColor: diff >= 0 ? "#F0FFF4" : "#FFF5F5",
          border: `2px solid ${diff >= 0 ? "#00C851" : "#FF6B6B"}`,
        }}
      >
        {diffText}
      </div>

      {/* 4週間 SVG バーチャート */}
      <p className="text-xs font-bold text-gray-600 mb-1">
        📊 かこ 4しゅうかんの おてつだいかいすう
      </p>
      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        style={{ display: "block" }}
        role="img"
        aria-label="4しゅうかん おてつだいかいすうグラフ"
      >
        {/* Y軸 */}
        <line
          x1={PL} y1={PT}
          x2={PL} y2={PT + innerH}
          stroke="#000" strokeWidth="2"
        />
        {/* X軸 */}
        <line
          x1={PL} y1={PT + innerH}
          x2={W}  y2={PT + innerH}
          stroke="#000" strokeWidth="2"
        />

        {/* Y軸 目盛り */}
        {yTicks.map((v) => {
          const y = PT + innerH - v * scale;
          return (
            <g key={v}>
              <line
                x1={PL - 4} y1={y}
                x2={PL}     y2={y}
                stroke="#000" strokeWidth="1.5"
              />
              <text
                x={PL - 6} y={y + 4}
                textAnchor="end" fontSize="9" fill="#666"
              >
                {v}
              </text>
            </g>
          );
        })}

        {/* 目標ライン（weekGoal > 0 かつ描画範囲内の場合のみ） */}
        {weekGoal > 0 && weekGoal <= maxCount * 1.1 && (
          <g>
            <line
              x1={PL}  y1={goalY}
              x2={W}   y2={goalY}
              stroke="#FF4E4E" strokeWidth="2" strokeDasharray="5,3"
            />
            <text
              x={W - 3} y={goalY - 3}
              textAnchor="end" fontSize="8" fill="#FF4E4E" fontWeight="bold"
            >
              もくひょう
            </text>
          </g>
        )}

        {/* バー */}
        {weekData.map((w, i) => {
          const slotX = PL + i * barSlotW;
          const barX = slotX + (barSlotW - barW) / 2;
          const barH = w.count > 0 ? Math.max(w.count * scale, 4) : 0;
          const barY = PT + innerH - barH;
          const isThisWeek = w.weeksAgo === 0;

          return (
            <g key={w.weeksAgo}>
              {/* バー本体（件数0のときは表示しない） */}
              {barH > 0 && (
                <rect
                  x={barX}
                  y={barY}
                  width={barW}
                  height={barH}
                  fill={isThisWeek ? "#FFD600" : "#FFE680"}
                  stroke="#000"
                  strokeWidth="2"
                  rx="4"
                />
              )}
              {/* 件数ラベル（0より大きい場合） */}
              {w.count > 0 && (
                <text
                  x={barX + barW / 2}
                  y={barY - 3}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="bold"
                  fill="#000"
                >
                  {w.count}
                </text>
              )}
              {/* X軸ラベル */}
              <text
                x={barX + barW / 2}
                y={H - 7}
                textAnchor="middle"
                fontSize="8"
                fill={isThisWeek ? "#000" : "#777"}
                fontWeight={isThisWeek ? "bold" : "normal"}
              >
                {w.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* 週目標設定 */}
      <div className="mt-3 flex items-center gap-2">
        <label className="text-xs font-bold text-gray-600 whitespace-nowrap">
          しゅうもくひょう:
        </label>
        <input
          type="number"
          value={weekGoal}
          onChange={(e) => handleGoalChange(Number(e.target.value))}
          className="w-16 px-2 py-1 rounded-lg text-sm font-bold text-center"
          style={{
            border: "2px solid var(--color-border)",
            backgroundColor: "var(--color-white)",
            outline: "none",
          }}
          min="0"
          max="99"
        />
        <span className="text-xs text-gray-500">かい / しゅう</span>
      </div>
    </div>
  );
}
