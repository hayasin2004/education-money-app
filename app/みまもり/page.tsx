"use client";

import { useEffect, useState } from "react";
import { Otetsudai, Oyasettei } from "@/types";
import {
  設定を取得,
  設定を保存,
  タスク一覧を取得,
  タスクを追加,
  タスクを削除,
  残高を取得,
  残高を保存,
} from "@/lib/localStorage";
import {
  通知許可状態を取得,
  通知を許可する,
  通知をスケジュール,
  通知をキャンセル,
  通知時刻を取得,
  テスト通知を送る,
  ServiceWorkerを登録,
} from "@/lib/notification";
import MokuhyoCard from "@/app/components/MokuhyoCard";
import ShujiReport from "@/app/components/ShujiReport";
import WeeklyReport from "@/app/components/WeeklyReport";
import DataExport from "@/app/components/DataExport";


// ============================================================
// メインページ: みまもり設定
// ============================================================
const LIMITTER_OPTIONS: { value: number; label: string; desc: string }[] = [
  { value: 5, label: "±5%", desc: "ひかえめ" },
  { value: 10, label: "±10%", desc: "ふつう" },
  { value: 20, label: "±20%", desc: "おおきめ" },
];

export default function みまもりPage() {
  const [設定, set設定] = useState<Oyasettei | null>(null);
  const [tasks, setTasks] = useState<Otetsudai[]>([]);
  const [残高, set残高] = useState({ tsukaeru: 0, unyou: 0 });
  const [newTaskNamae, setNewTaskNamae] = useState("");
  const [newTaskPoints, setNewTaskPoints] = useState(30);
  const [nyuukinGaku, setNyuukinGaku] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  // 通知関連
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>("default");
  const [notifTime, setNotifTime] = useState("08:00");
  const [notifEnabled, setNotifEnabled] = useState(false);

  useEffect(() => {
    set設定(設定を取得());
    setTasks(タスク一覧を取得());
    set残高(残高を取得());
    setNotifPermission(通知許可状態を取得());
    setNotifTime(通知時刻を取得());
    // SW登録
    ServiceWorkerを登録();
    setMounted(true);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  // 通知ハンドラ
  const handleNotifToggle = async () => {
    if (notifEnabled) {
      通知をキャンセル();
      setNotifEnabled(false);
      showToast("つうちを OFFにしました");
    } else {
      const perm = await 通知を許可する();
      setNotifPermission(perm);
      if (perm !== "granted") {
        showToast("つうちが きょかされませんでした");
        return;
      }
      await 通知をスケジュール(notifTime);
      setNotifEnabled(true);
      showToast(`まいにち ${notifTime} につうちします 🔔`);
    }
  };

  const handleNotifTimeChange = async (time: string) => {
    setNotifTime(time);
    if (notifEnabled) {
      await 通知をスケジュール(time);
      showToast(`つうちじかんを ${time} にへんこうしました`);
    }
  };

  const handleTestNotif = async () => {
    const perm = await 通知を許可する();
    setNotifPermission(perm);
    if (perm !== "granted") {
      showToast("つうちが きょかされていません");
      return;
    }
    await テスト通知を送る();
    showToast("テストつうちを おくりました！");
  };

  const handleLimitterChange = (value: number) => {
    if (!設定) return;
    set設定((prev) => (prev ? { ...prev, limitter: value } : prev));
    設定を保存({ limitter: value });
    showToast(`リミッターを ${value}% に変更しました`);
  };

  const handleNyuukin = () => {
    const gaku = parseInt(nyuukinGaku, 10);
    if (isNaN(gaku) || gaku <= 0) {
      showToast("ただしい きんがくを にゅうりょくしてください");
      return;
    }
    const new残高 = { ...残高, tsukaeru: 残高.tsukaeru + gaku };
    残高を保存(new残高.tsukaeru, new残高.unyou);
    set残高(new残高);
    設定を保存({ saishuu_nyuukinbi: new Date().toISOString() });
    set設定((prev) =>
      prev ? { ...prev, saishuu_nyuukinbi: new Date().toISOString() } : prev
    );
    setNyuukinGaku("");
    showToast(`${gaku.toLocaleString("ja-JP")}円 にゅうきんしました！💴`);
  };

  const handleAddTask = () => {
    const namae = newTaskNamae.trim();
    if (!namae) {
      showToast("タスク名を にゅうりょくしてください");
      return;
    }
    const newTask = タスクを追加({
      なまえ: namae,
      points: newTaskPoints,
      kurikaeshi: "まいにち",
      kanryou: false,
      kanryouNiji: null,
      yuukou: true,
    });
    setTasks((prev) => [...prev, newTask]);
    setNewTaskNamae("");
    setNewTaskPoints(30);
    showToast(`「${namae}」を ついかしました！`);
  };

  const handleDeleteTask = (id: string) => {
    タスクを削除(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    showToast("タスクを さくじょしました");
  };

  // SSR完了前はスケルトン表示
  if (!mounted || !設定) {
    return (
      <div className="pb-24">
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
          <h1 className="text-lg font-bold">みまもり設定 ⚙️</h1>
        </header>
        <div className="px-4 pt-4 animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const yuukouTasks = tasks.filter((t) => t.yuukou);
  const kanryouToday = yuukouTasks.filter((t) => t.kanryou).length;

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
        <h1 className="text-lg font-bold flex-1">みまもり設定 ⚙️</h1>
      </header>

      <main className="px-4 pt-4 space-y-4">
        {/* 週次サマリー */}
        <div
          className="card-neo"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          <p className="text-sm font-bold mb-3">こんしゅうの まとめ</p>
          <div className="grid grid-cols-2 gap-3">
            <div
              className="text-center py-3 rounded-xl"
              style={{ backgroundColor: "var(--color-white)", border: "2px solid var(--color-border)" }}
            >
              <p className="text-2xl font-bold tabular-nums">
                {残高.tsukaeru.toLocaleString("ja-JP")}円
              </p>
              <p className="text-xs text-gray-600 mt-0.5">💰 つかえるおかね</p>
            </div>
            <div
              className="text-center py-3 rounded-xl"
              style={{ backgroundColor: "var(--color-white)", border: "2px solid var(--color-border)" }}
            >
              <p className="text-2xl font-bold tabular-nums">
                {残高.unyou.toLocaleString("ja-JP")}円
              </p>
              <p className="text-xs text-gray-600 mt-0.5">📈 うんようちゅう</p>
            </div>
          </div>
          <div className="mt-3 flex justify-between text-xs text-gray-600">
            <span>
              きょうのがんばり: {kanryouToday}/{yuukouTasks.length} かんりょう
            </span>
            <span>
              れんぞく {/* renzokuDays placeholder */}
            </span>
          </div>
        </div>

        {/* 週次サマリー＋目標達成率グラフ */}
        <WeeklyReport />

        {/* あんしんリミッター */}
        <div className="card-neo">
          <p className="text-sm font-bold mb-1">あんしんリミッター 🛡️</p>
          <p className="text-xs text-gray-500 mb-3">
            1日の さいだい へんどうはばを せっていします
          </p>
          <div className="grid grid-cols-3 gap-2">
            {LIMITTER_OPTIONS.map((opt) => {
              const isActive = 設定.limitter === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => handleLimitterChange(opt.value)}
                  className="py-3 rounded-xl font-bold text-center transition-all"
                  style={{
                    backgroundColor: isActive ? "var(--color-success)" : "#F5F5F5",
                    color: isActive ? "white" : "var(--color-text-main)",
                    border: `3px solid ${isActive ? "var(--color-border)" : "#DDD"}`,
                  }}
                >
                  <p className="text-xl">{opt.label}</p>
                  <p className="text-xs mt-0.5">{opt.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* お小遣い入金 */}
        <div className="card-neo">
          <p className="text-sm font-bold mb-1">おこづかい にゅうきん 💴</p>
          {設定.saishuu_nyuukinbi && (
            <p className="text-xs text-gray-500 mb-2">
              まえかい:{" "}
              {new Date(設定.saishuu_nyuukinbi).toLocaleDateString("ja-JP")}
            </p>
          )}
          <div className="flex gap-2">
            <input
              type="number"
              value={nyuukinGaku}
              onChange={(e) => setNyuukinGaku(e.target.value)}
              placeholder="きんがくを にゅうりょく（円）"
              className="flex-1 px-3 py-2 rounded-xl text-sm font-bold"
              style={{
                border: "3px solid var(--color-border)",
                backgroundColor: "var(--color-white)",
                outline: "none",
              }}
              min="1"
              onKeyDown={(e) => e.key === "Enter" && handleNyuukin()}
            />
            <button
              onClick={handleNyuukin}
              className="px-4 py-2 rounded-xl font-bold text-sm"
              style={{
                backgroundColor: "var(--color-success)",
                color: "white",
                border: "3px solid var(--color-border)",
              }}
            >
              にゅうきん
            </button>
          </div>
        </div>

        {/* お手伝いタスク管理 */}
        <div className="card-neo">
          <p className="text-sm font-bold mb-3">おてつだいタスク ✏️</p>

          {/* 追加フォーム */}
          <div
            className="space-y-2 mb-4 p-3 rounded-xl"
            style={{ backgroundColor: "#FAFAFA", border: "2px solid #EEE" }}
          >
            <input
              type="text"
              value={newTaskNamae}
              onChange={(e) => setNewTaskNamae(e.target.value)}
              placeholder="タスク名（例: ふろそうじ）"
              className="w-full px-3 py-2 rounded-lg text-sm font-bold"
              style={{
                border: "2px solid #DDD",
                backgroundColor: "white",
                outline: "none",
              }}
              onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
            />
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-gray-600 whitespace-nowrap">
                ポイント:
              </label>
              <input
                type="number"
                value={newTaskPoints}
                onChange={(e) => setNewTaskPoints(Number(e.target.value))}
                className="w-20 px-2 py-1.5 rounded-lg text-sm font-bold text-center"
                style={{
                  border: "2px solid #DDD",
                  backgroundColor: "white",
                  outline: "none",
                }}
                min="1"
                max="999"
              />
              <button
                onClick={handleAddTask}
                className="flex-1 py-2 rounded-lg font-bold text-sm"
                style={{
                  backgroundColor: "var(--color-primary)",
                  border: "2px solid var(--color-border)",
                }}
              >
                ＋ ついか
              </button>
            </div>
          </div>

          {/* タスク一覧 */}
          <div className="space-y-2">
            {yuukouTasks.length === 0 && (
              <p className="text-center text-sm text-gray-400 py-4">
                タスクがありません
              </p>
            )}
            {yuukouTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-2 px-3 py-2 rounded-lg"
                style={{ backgroundColor: "#FAFAFA", border: "2px solid #EEE" }}
              >
                <span className="flex-1 text-sm font-bold">{task.なまえ}</span>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: "var(--color-primary)",
                    border: "1px solid var(--color-border)",
                  }}
                >
                  {task.points}pt
                </span>
                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className="w-7 h-7 flex items-center justify-center rounded-full text-sm font-bold"
                  style={{
                    backgroundColor: "#FFE5E5",
                    border: "2px solid #FF6B6B",
                    color: "#FF6B6B",
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 目標設定 */}
        <MokuhyoCard currentZandaka={残高.tsukaeru} />

        {/* 週次レポート */}
        <ShujiReport />

        {/* おしらせ設定 */}
        <div className="card-neo">
          <p className="text-sm font-bold mb-1">おしらせ設定 🔔</p>
          <p className="text-xs text-gray-500 mb-4">
            まいにち きまった じかんに おしらせします
          </p>

          {/* 許可状態バナー */}
          {notifPermission === "denied" && (
            <div
              className="mb-3 px-3 py-2 rounded-xl text-xs font-bold"
              style={{ backgroundColor: "#FFE5E5", border: "2px solid #FF6B6B", color: "#CC0000" }}
            >
              ⚠️ ブラウザのせっていで つうちが きょかされていません
            </div>
          )}

          {/* 時刻設定 */}
          <div className="flex items-center gap-3 mb-4">
            <label className="text-sm font-bold text-gray-600 whitespace-nowrap">
              じかん:
            </label>
            <input
              type="time"
              value={notifTime}
              onChange={(e) => handleNotifTimeChange(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl text-sm font-bold"
              style={{
                border: "3px solid var(--color-border)",
                backgroundColor: "var(--color-white)",
                outline: "none",
              }}
            />
          </div>

          {/* ON/OFFボタン */}
          <div className="flex gap-2">
            <button
              onClick={handleNotifToggle}
              className="flex-1 py-3 rounded-xl font-bold text-sm transition-all"
              style={{
                backgroundColor: notifEnabled ? "var(--color-success)" : "#F5F5F5",
                color: notifEnabled ? "white" : "var(--color-text-main)",
                border: "3px solid " + (notifEnabled ? "var(--color-border)" : "#DDD"),
              }}
            >
              {notifEnabled ? "🔔 ONです" : "🔕 OFFです"}
            </button>
            <button
              onClick={handleTestNotif}
              className="px-4 py-3 rounded-xl font-bold text-xs"
              style={{
                backgroundColor: "#F5F5F5",
                border: "3px solid #DDD",
              }}
            >
              テスト
            </button>
          </div>
        </div>

        {/* データほぞん */}
        <DataExport />
      </main>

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
