// ============================================================
// おうえんノート — 通知ヘルパー
// ネイティブアプリ移行を見越してロジックをlib/に分離
// ============================================================

const NOTIFICATION_TIME_KEY = "ouen-note:notification-time";
const SW_PATH = "/sw.js";

// ------------------------------------------------------------
// SSRチェック
// ------------------------------------------------------------
function isClient(): boolean {
  return typeof window !== "undefined";
}

// ------------------------------------------------------------
// 通知許可を要求
// ------------------------------------------------------------
export async function 通知を許可する(): Promise<NotificationPermission> {
  if (!isClient()) return "default";
  if (!("Notification" in window)) return "denied";
  if (Notification.permission === "granted") return "granted";
  const result = await Notification.requestPermission();
  return result;
}

// ------------------------------------------------------------
// 現在の通知許可状態を取得
// ------------------------------------------------------------
export function 通知許可状態を取得(): NotificationPermission {
  if (!isClient() || !("Notification" in window)) return "denied";
  return Notification.permission;
}

// ------------------------------------------------------------
// 通知時刻を保存
// ------------------------------------------------------------
export function 通知時刻を保存(time: string): void {
  if (!isClient()) return;
  localStorage.setItem(NOTIFICATION_TIME_KEY, time);
}

// ------------------------------------------------------------
// 通知時刻を取得
// ------------------------------------------------------------
export function 通知時刻を取得(): string {
  if (!isClient()) return "08:00";
  return localStorage.getItem(NOTIFICATION_TIME_KEY) ?? "08:00";
}

// ------------------------------------------------------------
// ServiceWorkerを登録
// ------------------------------------------------------------
export async function ServiceWorkerを登録(): Promise<ServiceWorkerRegistration | null> {
  if (!isClient() || !("serviceWorker" in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.register(SW_PATH);
    return reg;
  } catch {
    return null;
  }
}

// ------------------------------------------------------------
// 通知をスケジュール（毎日指定時刻）
// SW経由でローカル通知を送る
// ネイティブ移行時はここをPush通知APIに差し替える
// ------------------------------------------------------------
export async function 通知をスケジュール(time: string): Promise<boolean> {
  if (!isClient()) return false;
  const permission = await 通知を許可する();
  if (permission !== "granted") return false;

  通知時刻を保存(time);

  // ServiceWorker に時刻を送信
  if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: "SCHEDULE_NOTIFICATION",
      time,
    });
    return true;
  }

  // SW未準備の場合は登録してリトライ
  const reg = await ServiceWorkerを登録();
  if (!reg) return false;

  await navigator.serviceWorker.ready;
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: "SCHEDULE_NOTIFICATION",
      time,
    });
  }
  return true;
}

// ------------------------------------------------------------
// 通知をキャンセル
// ------------------------------------------------------------
export function 通知をキャンセル(): void {
  if (!isClient()) return;
  if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({ type: "CANCEL_NOTIFICATION" });
  }
  localStorage.removeItem(NOTIFICATION_TIME_KEY);
}

// ------------------------------------------------------------
// テスト通知を即時送信（設定確認用）
// ------------------------------------------------------------
export async function テスト通知を送る(): Promise<void> {
  if (!isClient() || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  new Notification("おうえんノート 📓", {
    body: "つうちの テストです！きょうも がんばろう！",
    icon: "/favicon.ico",
  });
}
