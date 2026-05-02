"use client";

import { useEffect, useState, useCallback } from "react";
import { Otetsudai } from "@/types";
import {
  タスク一覧を取得,
  タスクを更新,
  残高を取得,
  残高を保存,
} from "@/lib/localStorage";

// ============================================================
// サブコンポーネント: 使途選択モーダル
// ============================================================
function ShitoModal({
  task,
  onSelect,
  onCancel,
}: {
  task: Otetsudai;
  onSelect: (shito: "つかう" | "うんようする") => void;
  onCancel: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ backgroundColor: "rgba(0,0,0,0.4)" }}
    >
      <div
        className="w-full max-w-app rounded-t-3xl p-6 pb-10"
        style={{
          backgroundColor: "var(--color-white)",
          border: "var(--border-strong)",
          borderBottom: "none",
        }}
      >
        <div className="text-center mb-6">
          <p className="text-lg font-bold mb-1">
            「{task.なまえ}」かんりょう！🎉
          </p>
          <p className="text-sm text-gray-600">
            +{task.points}ポイント を どうする？
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <button
            onClick={() => onSelect("つかう")}
            className="py-4 rounded-2xl font-bold text-center"
            style={{
              backgroundColor: "#FFF9E6",
              border: "3px solid var(--color-border)",
            }}
          >
            <p className="text-3xl mb-1">💰</p>
            <p className="text-base">つかう</p>
            <p className="text-xs font-normal text-gray-500 mt-0.5">
              つかえるおかねに
            </p>
          </button>
          <button
            onClick={() => onSelect("うんようする")}
            className="py-4 rounded-2xl font-bold text-center"
            style={{
              backgroundColor: "#E6F4FF",
              border: "3px solid var(--color-border)",
            }}
          >
            <p className="text-3xl mb-1">📈</p>
            <p className="text-base">うんようする</p>
            <p className="text-xs font-normal text-gray-500 mt-0.5">
              うんようちゅうに
            </p>
          </button>
        </div>

        <button
          onClick={onCancel}
          className="w-full py-3 rounded-xl text-sm font-bold"
          style={{ backgroundColor: "#F5F5F5", border: "2px solid #DDD" }}
        >
          もどる
        </button>
      </div>
    </div>
  );
}


// ============================================================
// メインページ: がんばりリスト
// ============================================================
export default function がんばりリストPage() {
  const [tasks, setTasks] = useState<Otetsudai[]>([]);
  const [modalTask, setModalTask] = useState<Otetsudai | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [残高, set残高] = useState({ tsukaeru: 0, unyou: 0 });

  useEffect(() => {
    setTasks(タスク一覧を取得());
    set残高(残高を取得());
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const handleKanryouClick = (task: Otetsudai) => {
    if (task.kanryou) return;
    setModalTask(task);
  };

  const handleShitoSelect = async (shito: "つかう" | "うんようする") => {
    if (!modalTask) return;
    const target = modalTask;
    setModalTask(null);

    try {
      const res = await fetch("/api/お手伝い完了", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          タスクId: target.id,
          選択: shito,
          points: target.points,
          現在残高tsukaeru: 残高.tsukaeru,
          現在残高unyou: 残高.unyou,
        }),
      });

      const json = await res.json();

      if (json.success) {
        タスクを更新(target.id, {
          kanryou: true,
          kanryouNiji: new Date().toISOString(),
        });
        残高を保存(json.残高更新後.tsukaeru, json.残高更新後.unyou);
        set残高(json.残高更新後);
        setTasks((prev) =>
          prev.map((t) =>
            t.id === target.id
              ? { ...t, kanryou: true, kanryouNiji: new Date().toISOString() }
              : t
          )
        );
        showToast(
          `+${json.付与ポイント}pt ${
            shito === "つかう" ? "💰 つかえるおかねに" : "📈 うんようちゅうに"
          } ついたよ！`
        );
      } else {
        throw new Error(json.error);
      }
    } catch {
      // APIエラー時はローカルのみ更新
      const 付与額 = target.points;
      const new残高 = {
        tsukaeru:
          shito === "つかう" ? 残高.tsukaeru + 付与額 : 残高.tsukaeru,
        unyou:
          shito === "うんようする" ? 残高.unyou + 付与額 : 残高.unyou,
      };
      タスクを更新(target.id, {
        kanryou: true,
        kanryouNiji: new Date().toISOString(),
      });
      残高を保存(new残高.tsukaeru, new残高.unyou);
      set残高(new残高);
      setTasks((prev) =>
        prev.map((t) =>
          t.id === target.id
            ? { ...t, kanryou: true, kanryouNiji: new Date().toISOString() }
            : t
        )
      );
      showToast(`+${target.points}pt ついたよ！`);
    }
  };

  const yuukouTasks = tasks.filter((t) => t.yuukou);
  const kanryouCount = yuukouTasks.filter((t) => t.kanryou).length;
  const totalPoints = yuukouTasks
    .filter((t) => t.kanryou)
    .reduce((sum, t) => sum + t.points, 0);
  const allDone =
    yuukouTasks.length > 0 && kanryouCount === yuukouTasks.length;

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
        <a href="/" style={{ textDecoration: "none", fontSize: "1.25rem" }}>
          ←
        </a>
        <h1 className="text-lg font-bold flex-1">がんばりリスト ⭐</h1>
        <span
          className="text-sm font-bold px-3 py-1 rounded-full"
          style={{
            backgroundColor: "var(--color-white)",
            border: "var(--border-light)",
          }}
        >
          {kanryouCount}/{yuukouTasks.length}
        </span>
      </header>

      <main className="px-4 pt-4">
        {/* 今日の進捗カード */}
        <div
          className="card-neo mb-4"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          <p className="text-sm font-bold mb-2">きょうの がんばり</p>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-2xl font-bold">
                {kanryouCount}/{yuukouTasks.length} かんりょう
              </p>
              <p className="text-sm text-gray-600">+{totalPoints}pt かくとく！</p>
            </div>
            <span className="text-4xl">{allDone ? "🎉" : "⭐"}</span>
          </div>
          {/* プログレスバー */}
          <div
            className="mt-3 w-full h-3 rounded-full"
            style={{ backgroundColor: "rgba(0,0,0,0.1)" }}
          >
            <div
              className="h-3 rounded-full transition-all"
              style={{
                width:
                  yuukouTasks.length > 0
                    ? `${(kanryouCount / yuukouTasks.length) * 100}%`
                    : "0%",
                backgroundColor: "var(--color-success)",
                border: "2px solid var(--color-border)",
              }}
            />
          </div>
        </div>

        {/* タスク一覧 */}
        <div className="space-y-3">
          {yuukouTasks.length === 0 && (
            <div className="card-neo text-center py-8 text-gray-400">
              <p className="text-4xl mb-2">📋</p>
              <p className="font-bold">タスクがありません</p>
              <p className="text-sm mt-1">
                みまもり画面からタスクを追加してね
              </p>
            </div>
          )}

          {yuukouTasks.map((task) => (
            <div
              key={task.id}
              className="card-neo flex items-center gap-3"
              style={{
                backgroundColor: task.kanryou ? "#F0FFF4" : "var(--color-white)",
                borderColor: task.kanryou ? "#00C851" : "var(--color-border)",
              }}
            >
              <button
                onClick={() => handleKanryouClick(task)}
                disabled={task.kanryou}
                className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-2xl transition-all"
                style={{
                  backgroundColor: task.kanryou
                    ? "#00C851"
                    : "var(--color-primary)",
                  border: "3px solid var(--color-border)",
                  cursor: task.kanryou ? "default" : "pointer",
                }}
              >
                {task.kanryou ? "✅" : "☐"}
              </button>

              <div className="flex-1 min-w-0">
                <p
                  className={`font-bold ${
                    task.kanryou ? "line-through text-gray-400" : ""
                  }`}
                >
                  {task.なまえ}
                </p>
                <p className="text-xs text-gray-500">{task.kurikaeshi}</p>
              </div>

              <span
                className="text-sm font-bold px-3 py-1 rounded-full flex-shrink-0"
                style={{
                  backgroundColor: "var(--color-primary)",
                  border: "2px solid var(--color-border)",
                }}
              >
                +{task.points}pt
              </span>
            </div>
          ))}
        </div>
      </main>

      {/* 使途選択モーダル */}
      {modalTask && (
        <ShitoModal
          task={modalTask}
          onSelect={handleShitoSelect}
          onCancel={() => setModalTask(null)}
        />
      )}

      {/* トースト通知 */}
      {toast && (
        <div
          className="fixed top-4 left-1/2 z-50 px-4 py-2 rounded-full font-bold text-sm shadow-lg"
          style={{
            transform: "translateX(-50%)",
            backgroundColor: "var(--color-success)",
            color: "white",
            border: "3px solid var(--color-border)",
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
