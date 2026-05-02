// ============================================================
// おうえんノート — Service Worker
// 毎日指定時刻のローカル通知を処理する
// ============================================================

const CACHE_NAME = "ouen-note-sw-v1";
let scheduledTime = null; // "HH:MM" 形式
let timerHandle = null;

// ------------------------------------------------------------
// インストール・アクティベート
// ------------------------------------------------------------
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// ------------------------------------------------------------
// メッセージ受信（ページからの制御）
// ------------------------------------------------------------
self.addEventListener("message", (event) => {
  const { type, time } = event.data || {};

  if (type === "SCHEDULE_NOTIFICATION") {
    scheduledTime = time;
    clearTimer();
    scheduleNext();
  } else if (type === "CANCEL_NOTIFICATION") {
    scheduledTime = null;
    clearTimer();
  }
});

// ------------------------------------------------------------
// タイマー管理
// ------------------------------------------------------------
function clearTimer() {
  if (timerHandle !== null) {
    clearTimeout(timerHandle);
    timerHandle = null;
  }
}

function scheduleNext() {
  if (!scheduledTime) return;

  const [hh, mm] = scheduledTime.split(":").map(Number);
  const now = new Date();
  const next = new Date(now);
  next.setHours(hh, mm, 0, 0);

  // 今日の指定時刻を過ぎていたら翌日にセット
  if (next <= now) {
    next.setDate(next.getDate() + 1);
  }

  const msUntilNext = next.getTime() - now.getTime();

  timerHandle = setTimeout(() => {
    fireNotification();
    // 翌日も繰り返す
    timerHandle = setTimeout(function repeat() {
      fireNotification();
      timerHandle = setTimeout(repeat, 24 * 60 * 60 * 1000);
    }, 24 * 60 * 60 * 1000);
  }, msUntilNext);
}

function fireNotification() {
  self.registration.showNotification("おうえんノート 📓", {
    body: "きょうのかぶのようすをチェックしよう！📈",
    icon: "/favicon.ico",
    badge: "/favicon.ico",
    tag: "ouen-note-daily",
    renotify: true,
  });
}

// ------------------------------------------------------------
// 通知クリック（アプリを開く）
// ------------------------------------------------------------
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow("/");
    })
  );
});
