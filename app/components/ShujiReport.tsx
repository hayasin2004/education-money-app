"use client";

import { useEffect, useState } from "react";
import { 残高履歴を取得, タスク一覧を取得, 振り返り一覧を取得 } from "@/lib/localStorage";
import { FurikaeriStampEmoji } from "@/types";

// ============================================================
// 週次レポートカード
// ============================================================

interface ReportData {
  zandakuSennshu: number;
  zandakuKonshu: number;
  unyouHendo: number;
  unyouHendoRate: number;
  kanryouCount: number;
  stampSummary: Record<FurikaeriStampEmoji, number>;
}

function getWeekRange(): { start: string; end: string } {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sun
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - dayOfWeek - 7); // 先週月曜
  startDate.setDate(startDate.getDate() + 1); // 月曜
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6); // 日曜

  return {
    start: startDate.toISOString().slice(0, 10),
    end: endDate.toISOString().slice(0, 10),
  };
}

function StatBox({ value, label, unit = "" }: { value: string | number; label: string; unit?: string }) {
  return (
    <div
      className="flex flex-col items-center py-3 rounded-xl"
      style={{ backgroundColor: "var(--color-white)", border: "2px solid var(--color-border)" }}
    >
      <p className="text-xl font-bold tabular-nums">
        {typeof value === "number" ? value.toLocaleString("ja-JP") : value}
        {unit && <span className="text-xs ml-0.5">{unit}</span>}
      </p>
      <p className="text-xs text-gray-600 mt-0.5">{label}</p>
    </div>
  );
}

export default function ShujiReport() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [weekLabel, setWeekLabel] = useState("");

  useEffect(() => {
    const { start, end } = getWeekRange();
    const startMM = start.slice(5).replace("-", "/");
    const endMM = end.slice(5).replace("-", "/");
    setWeekLabel(`${startMM} 〜 ${endMM}`);

    const history = 残高履歴を取得();
    const furikaeri = 振り返り一覧を取得();

    // 先週の残高変動
    const weekEntries = history.filter((e) => e.date >= start && e.date <= end);
    const sennshu = history.filter((e) => e.date < start).slice(-1)[0]?.unyou ?? 0;
    const konshu = weekEntries.slice(-1)[0]?.unyou ?? sennshu;
    const unyouHendo = konshu - sennshu;
    const unyouHendoRate = sennshu > 0 ? (unyouHendo / sennshu) * 100 : 0;

    // お手伝い完了数（タスクのkanryouベースの概算）
    const tasks = タスク一覧を取得();
    const kanryouCount = tasks.filter((t) => t.yuukou && t.kanryou).length;

    // スタンプ集計
    const stampSummary: Record<FurikaeriStampEmoji, number> = {
      "😊": 0, "😤": 0, "🤔": 0, "💪": 0,
    };
    furikaeri
      .filter((e) => e.date >= start && e.date <= end)
      .forEach((e) => {
        if (e.stamp in stampSummary) stampSummary[e.stamp]++;
      });

    setReport({
      zandakuSennshu: sennshu,
      zandakuKonshu: konshu,
      unyouHendo,
      unyouHendoRate,
      kanryouCount,
      stampSummary,
    });
  }, []);

  if (!report) return null;

  const hendoSign = report.unyouHendo >= 0 ? "+" : "";
  const hendoColor = report.unyouHendo >= 0 ? "#00C851" : "#FF4444";

  const topStamp = (Object.entries(report.stampSummary) as [FurikaeriStampEmoji, number][])
    .sort((a, b) => b[1] - a[1])
    .find(([, count]) => count > 0);

  return (
    <div className="card-neo mb-4">
      <p className="text-sm font-bold mb-1">📊 せんしゅうの まとめ</p>
      <p className="text-xs text-gray-500 mb-3">{weekLabel}</p>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <StatBox
          value={`${hendoSign}${report.unyouHendo.toLocaleString("ja-JP")}`}
          label="📈 うんよう変動"
          unit="円"
        />
        <StatBox
          value={`${hendoSign}${report.unyouHendoRate.toFixed(1)}`}
          label="📉 変動率"
          unit="%"
        />
        <StatBox
          value={report.kanryouCount}
          label="✅ お手伝い完了"
          unit="回"
        />
        <div
          className="flex flex-col items-center py-3 rounded-xl"
          style={{ backgroundColor: "var(--color-white)", border: "2px solid var(--color-border)" }}
        >
          <p className="text-xl font-bold">
            {topStamp ? topStamp[0] : "－"}
          </p>
          <p className="text-xs text-gray-600 mt-0.5">いちばん多いスタンプ</p>
        </div>
      </div>

      {/* スタンプ詳細 */}
      <div className="flex gap-2 justify-center">
        {(Object.entries(report.stampSummary) as [FurikaeriStampEmoji, number][]).map(([stamp, count]) => (
          <div
            key={stamp}
            className="flex flex-col items-center px-3 py-1.5 rounded-xl"
            style={{ backgroundColor: count > 0 ? "var(--color-primary)" : "#F5F5F5", border: "1.5px solid #DDD" }}
          >
            <span className="text-lg">{stamp}</span>
            <span className="text-xs font-bold tabular-nums">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
