"use client";

import { useRef, useState } from "react";
import { 全データをエクスポート, 全データをインポート, ExportData } from "@/lib/localStorage";

// ============================================================
// データエクスポート / インポートコンポーネント
// ネイティブアプリ移行時は同一インターフェースで差し替え可能
// ============================================================

export default function DataExport() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  function showStatus(msg: string, err = false) {
    setStatus(msg);
    setIsError(err);
    setTimeout(() => setStatus(null), 3000);
  }

  // ---- エクスポート ----
  function handleExport() {
    try {
      const exportData = 全データをエクスポート();
      const json = JSON.stringify(exportData, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      a.href = url;
      a.download = `ouen-note-backup-${dateStr}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showStatus("ほぞんしました！ 💾");
    } catch {
      showStatus("ほぞんに しっぱいしました", true);
    }
  }

  // ---- インポート ----
  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        const parsed: ExportData = JSON.parse(text);

        if (!parsed.version || !parsed.data) {
          showStatus("ファイルの かたちが ただしくありません", true);
          return;
        }

        全データをインポート(parsed);
        showStatus("よみこみました！ページをリロードします...");
        setTimeout(() => window.location.reload(), 1500);
      } catch {
        showStatus("ファイルの よみこみに しっぱいしました", true);
      }
    };
    reader.readAsText(file);

    // ファイル選択をリセット（同一ファイル再選択を可能にする）
    e.target.value = "";
  }

  return (
    <div className="card-neo">
      <p className="text-sm font-bold mb-1">データのほぞん 💾</p>
      <p className="text-xs text-gray-500 mb-4">
        データを ファイルに ほぞんしたり、もとに もどしたりできます
      </p>

      <div className="flex gap-3">
        <button
          onClick={handleExport}
          className="flex-1 py-3 rounded-xl font-bold text-sm transition-all"
          style={{
            backgroundColor: "var(--color-primary)",
            border: "3px solid var(--color-border)",
          }}
        >
          データをほぞんする 💾
        </button>
        <button
          onClick={handleImportClick}
          className="flex-1 py-3 rounded-xl font-bold text-sm transition-all"
          style={{
            backgroundColor: "#F5F5F5",
            border: "3px solid #DDD",
          }}
        >
          データをよみこむ 📂
        </button>
      </div>

      {/* 隠しファイル入力 */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* ステータストースト */}
      {status && (
        <div
          className="mt-3 px-4 py-2 rounded-xl text-sm font-bold text-center"
          style={{
            backgroundColor: isError ? "#FFE5E5" : "#E8F5E9",
            border: "2px solid " + (isError ? "#FF6B6B" : "#00C851"),
            color: isError ? "#FF3333" : "#00C851",
          }}
        >
          {status}
        </div>
      )}

      <p className="text-xs text-gray-400 mt-3 text-center">
        ※ バックアップファイルには すべてのデータが ふくまれます
      </p>
    </div>
  );
}
