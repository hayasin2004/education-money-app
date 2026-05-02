// ============================================================
// おうえんノート — localStorage ヘルパー（SSR安全）
// ============================================================
import {
  STORAGE_KEYS,
  Kodomo,
  Otetsudai,
  Oyasettei,
  DEFAULT_OTETSUDAI,
  DEFAULT_SETTINGS,
  ZandakuHistoryEntry,
  FurikaeriKiroku,
  FurikaeriStampEmoji,
  Mokuhyo,
  YosokuEntry,
  YosokuSentaku,
} from "@/types";

// ------------------------------------------------------------
// SSRチェック
// ------------------------------------------------------------
function isClient(): boolean {
  return typeof window !== "undefined";
}

// ============================================================
// 残高
// ============================================================
export function 残高を取得(): { tsukaeru: number; unyou: number } {
  if (!isClient()) return { tsukaeru: 1200, unyou: 3000 };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.KODOMO);
    if (!raw) return { tsukaeru: 1200, unyou: 3000 };
    const kodomo: Kodomo = JSON.parse(raw);
    return {
      tsukaeru: kodomo.tsukaeruZandaka,
      unyou: kodomo.unyouZandaka,
    };
  } catch {
    return { tsukaeru: 1200, unyou: 3000 };
  }
}

export function 残高を保存(tsukaeru: number, unyou: number): void {
  if (!isClient()) return;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.KODOMO);
    const base: Kodomo = raw
      ? JSON.parse(raw)
      : {
          id: crypto.randomUUID(),
          なまえ: "たろう",
          avatar: "🐣",
          tsukaeruZandaka: 1200,
          unyouZandaka: 3000,
          pointZandaka: 0,
          renzokuDays: 0,
          sakuseiNiji: new Date().toISOString(),
          koushinhiji: new Date().toISOString(),
        };
    base.tsukaeruZandaka = tsukaeru;
    base.unyouZandaka = unyou;
    base.koushinhiji = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.KODOMO, JSON.stringify(base));
  } catch {
    // localStorage書き込みエラーは無視
  }
}

// ============================================================
// タスク一覧
// ============================================================
export function タスク一覧を取得(): Otetsudai[] {
  if (!isClient()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.OTETSUDAI);
    if (!raw) {
      // 初期データを生成して保存
      const defaults: Otetsudai[] = DEFAULT_OTETSUDAI.map((t) => ({
        ...t,
        id: crypto.randomUUID(),
        sakuseiNiji: new Date().toISOString(),
      }));
      localStorage.setItem(STORAGE_KEYS.OTETSUDAI, JSON.stringify(defaults));
      return defaults;
    }
    return JSON.parse(raw) as Otetsudai[];
  } catch {
    return [];
  }
}

export function タスクを追加(
  task: Omit<Otetsudai, "id" | "sakuseiNiji">
): Otetsudai {
  const newTask: Otetsudai = {
    ...task,
    id: crypto.randomUUID(),
    sakuseiNiji: new Date().toISOString(),
  };
  if (isClient()) {
    const list = タスク一覧を取得();
    list.push(newTask);
    localStorage.setItem(STORAGE_KEYS.OTETSUDAI, JSON.stringify(list));
  }
  return newTask;
}

export function タスクを更新(
  id: string,
  updates: Partial<Otetsudai>
): void {
  if (!isClient()) return;
  const list = タスク一覧を取得();
  const idx = list.findIndex((t) => t.id === id);
  if (idx === -1) return;
  list[idx] = { ...list[idx], ...updates };
  localStorage.setItem(STORAGE_KEYS.OTETSUDAI, JSON.stringify(list));
}

export function タスクを削除(id: string): void {
  if (!isClient()) return;
  const list = タスク一覧を取得().filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEYS.OTETSUDAI, JSON.stringify(list));
}

// ============================================================
// 設定
// ============================================================
export function 設定を取得(): Oyasettei {
  const now = new Date().toISOString();
  if (!isClient()) {
    return { ...DEFAULT_SETTINGS, sakuseiNiji: now, koushinhiji: now };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) {
      const defaults: Oyasettei = {
        ...DEFAULT_SETTINGS,
        sakuseiNiji: now,
        koushinhiji: now,
      };
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaults));
      return defaults;
    }
    return JSON.parse(raw) as Oyasettei;
  } catch {
    return { ...DEFAULT_SETTINGS, sakuseiNiji: now, koushinhiji: now };
  }
}

export function 設定を保存(settings: Partial<Oyasettei>): void {
  if (!isClient()) return;
  try {
    const current = 設定を取得();
    const updated: Oyasettei = {
      ...current,
      ...settings,
      koushinhiji: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
  } catch {
    // localStorage書き込みエラーは無視
  }
}

// ============================================================
// 残高履歴
// ============================================================
export function 残高履歴を取得(): ZandakuHistoryEntry[] {
  if (!isClient()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ZANDAKA_HISTORY);
    if (!raw) return [];
    return JSON.parse(raw) as ZandakuHistoryEntry[];
  } catch {
    return [];
  }
}

export function 残高履歴を記録(unyou: number, tsukaeru: number): void {
  if (!isClient()) return;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const history = 残高履歴を取得();
    // 同じ日付のエントリは上書き
    const idx = history.findIndex((e) => e.date === today);
    const entry: ZandakuHistoryEntry = { date: today, unyou, tsukaeru };
    if (idx >= 0) {
      history[idx] = entry;
    } else {
      history.push(entry);
    }
    // 直近90日分のみ保持
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 90);
    const cutoffStr = cutoff.toISOString().slice(0, 10);
    const trimmed = history.filter((e) => e.date >= cutoffStr);
    trimmed.sort((a, b) => a.date.localeCompare(b.date));
    localStorage.setItem(STORAGE_KEYS.ZANDAKA_HISTORY, JSON.stringify(trimmed));
  } catch {
    // 無視
  }
}

// ============================================================
// 振り返りスタンプ
// ============================================================
export function 振り返り一覧を取得(): FurikaeriKiroku[] {
  if (!isClient()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FURIKAERI);
    if (!raw) return [];
    return JSON.parse(raw) as FurikaeriKiroku[];
  } catch {
    return [];
  }
}

export function 振り返りを保存(stamp: FurikaeriStampEmoji, label: string): void {
  if (!isClient()) return;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const list = 振り返り一覧を取得();
    // 同じ日付は上書き
    const idx = list.findIndex((e) => e.date === today);
    const entry: FurikaeriKiroku = {
      id: crypto.randomUUID(),
      date: today,
      stamp,
      label,
    };
    if (idx >= 0) {
      list[idx] = entry;
    } else {
      list.push(entry);
    }
    list.sort((a, b) => b.date.localeCompare(a.date));
    localStorage.setItem(STORAGE_KEYS.FURIKAERI, JSON.stringify(list));
  } catch {
    // 無視
  }
}

// ============================================================
// 目標設定
// ============================================================
export function 目標一覧を取得(): Mokuhyo[] {
  if (!isClient()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MOKUHYO);
    if (!raw) return [];
    return JSON.parse(raw) as Mokuhyo[];
  } catch {
    return [];
  }
}

export function 目標を保存(mokuhyo: Omit<Mokuhyo, "id" | "sakuseiNiji">): Mokuhyo {
  const newMokuhyo: Mokuhyo = {
    ...mokuhyo,
    id: crypto.randomUUID(),
    sakuseiNiji: new Date().toISOString(),
  };
  if (isClient()) {
    const list = 目標一覧を取得();
    list.push(newMokuhyo);
    localStorage.setItem(STORAGE_KEYS.MOKUHYO, JSON.stringify(list));
  }
  return newMokuhyo;
}

export function 目標を削除(id: string): void {
  if (!isClient()) return;
  const list = 目標一覧を取得().filter((m) => m.id !== id);
  localStorage.setItem(STORAGE_KEYS.MOKUHYO, JSON.stringify(list));
}

// ============================================================
// ポイント
// ============================================================
export function ポイントを取得(): number {
  if (!isClient()) return 0;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.KODOMO);
    if (!raw) return 0;
    const kodomo: Kodomo = JSON.parse(raw);
    return kodomo.pointZandaka ?? 0;
  } catch {
    return 0;
  }
}

export function ポイントを加算(delta: number): number {
  if (!isClient()) return 0;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.KODOMO);
    const base: Kodomo = raw
      ? JSON.parse(raw)
      : {
          id: crypto.randomUUID(),
          なまえ: "たろう",
          avatar: "🐣",
          tsukaeruZandaka: 1200,
          unyouZandaka: 3000,
          pointZandaka: 0,
          renzokuDays: 0,
          sakuseiNiji: new Date().toISOString(),
          koushinhiji: new Date().toISOString(),
        };
    base.pointZandaka = Math.max(0, (base.pointZandaka ?? 0) + delta);
    base.koushinhiji = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.KODOMO, JSON.stringify(base));
    return base.pointZandaka;
  } catch {
    return 0;
  }
}

export function 子ども名前を取得(): string {
  if (!isClient()) return "たろう";
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.KODOMO);
    if (!raw) return "たろう";
    const kodomo: Kodomo = JSON.parse(raw);
    return kodomo.なまえ || "たろう";
  } catch {
    return "たろう";
  }
}

export function 子ども名前を保存(namae: string): void {
  if (!isClient()) return;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.KODOMO);
    const base: Kodomo = raw
      ? JSON.parse(raw)
      : {
          id: crypto.randomUUID(),
          なまえ: namae,
          avatar: "🐣",
          tsukaeruZandaka: 0,
          unyouZandaka: 0,
          pointZandaka: 0,
          renzokuDays: 0,
          sakuseiNiji: new Date().toISOString(),
          koushinhiji: new Date().toISOString(),
        };
    base.なまえ = namae;
    base.koushinhiji = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.KODOMO, JSON.stringify(base));
  } catch {
    // 無視
  }
}

// ============================================================
// 予測ゲーム
// ============================================================
export function 予測一覧を取得(): YosokuEntry[] {
  if (!isClient()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.YOSOKU);
    if (!raw) return [];
    return JSON.parse(raw) as YosokuEntry[];
  } catch {
    return [];
  }
}

export function 今日の予測を取得(): YosokuEntry | null {
  const today = new Date().toISOString().slice(0, 10);
  return 予測一覧を取得().find((e) => e.yosokuDate === today) ?? null;
}

export function 予測を保存(sentaku: YosokuSentaku, riyuu: string): YosokuEntry {
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const entry: YosokuEntry = {
    id: crypto.randomUUID(),
    yosokuDate: today,
    kotaeDate: tomorrow,
    sentaku,
    riyuu,
    jissai: null,
    seikai: null,
    kakutokuPoints: 0,
  };
  if (isClient()) {
    const list = 予測一覧を取得().filter((e) => e.yosokuDate !== today);
    list.unshift(entry);
    // 直近30日分のみ保持
    const trimmed = list.slice(0, 30);
    localStorage.setItem(STORAGE_KEYS.YOSOKU, JSON.stringify(trimmed));
  }
  return entry;
}

export function 予測を答え合わせ(date: string, jissai: YosokuSentaku): void {
  if (!isClient()) return;
  const list = 予測一覧を取得();
  const idx = list.findIndex((e) => e.yosokuDate === date);
  if (idx === -1) return;
  const entry = list[idx];
  const seikai = entry.sentaku === jissai;
  const pts = seikai ? 10 : 1;
  list[idx] = { ...entry, jissai, seikai, kakutokuPoints: pts };
  localStorage.setItem(STORAGE_KEYS.YOSOKU, JSON.stringify(list));
  ポイントを加算(pts);
}

// ============================================================
// データエクスポート / インポート
// ============================================================

export interface ExportData {
  version: "1.0";
  exportedAt: string;
  data: Record<string, unknown>;
}

export function 全データをエクスポート(): ExportData {
  if (!isClient()) return { version: "1.0", exportedAt: new Date().toISOString(), data: {} };
  const data: Record<string, unknown> = {};
  for (const key of Object.values(STORAGE_KEYS)) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) data[key] = JSON.parse(raw);
    } catch {
      // 無視
    }
  }
  return {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function 全データをインポート(exportData: ExportData): void {
  if (!isClient()) return;
  if (exportData.version !== "1.0") throw new Error("対応していないバージョンです");
  for (const [key, value] of Object.entries(exportData.data)) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // 無視
    }
  }
}
