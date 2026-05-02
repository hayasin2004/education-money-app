// ============================================================
// おうえんノート — 主要型定義
// ============================================================

// ------------------------------------------------------------
// 子どもプロフィール・残高
// ------------------------------------------------------------
export interface Kodomo {
  /** ユニークID */
  id: string;
  /** ニックネーム */
  なまえ: string;
  /** アバター絵文字 */
  avatar: string;
  /** 使える残高（円） */
  tsukaeruZandaka: number;
  /** 運用中残高（円） */
  unyouZandaka: number;
  /** ポイント残高 */
  pointZandaka: number;
  /** 連続お手伝い日数 */
  renzokuDays: number;
  /** 作成日時 */
  sakuseiNiji: string;
  /** 最終更新日時 */
  koushinhiji: string;
}

// ------------------------------------------------------------
// お手伝いタスク
// ------------------------------------------------------------
export interface Otetsudai {
  /** ユニークID */
  id: string;
  /** タスク名 */
  なまえ: string;
  /** 獲得ポイント */
  points: number;
  /** 繰り返し設定 */
  kurikaeshi: "まいにち" | "へいじつのみ" | "しゅうまつのみ";
  /** 今日完了済みか */
  kanryou: boolean;
  /** 完了日時（完了済みの場合） */
  kanryouNiji: string | null;
  /** 有効/無効 */
  yuukou: boolean;
  /** 作成日時 */
  sakuseiNiji: string;
}

// ------------------------------------------------------------
// お手伝い完了履歴
// ------------------------------------------------------------
export interface Kiroku {
  /** ユニークID */
  id: string;
  /** タスクID */
  taskId: string;
  /** タスク名（履歴用スナップショット） */
  taskNamae: string;
  /** 獲得ポイント */
  kakutokuPoints: number;
  /** 完了日時 */
  kanryouNiji: string;
  /** 獲得スタンプ */
  stamp: Stamp;
  /** ポイントの使途 */
  shito: "つかう" | "うんようする" | null;
}

// ------------------------------------------------------------
// スタンプ
// ------------------------------------------------------------
export type Stamp = "⭐" | "🌟" | "💎" | "🎉";

export interface StampDefinition {
  emoji: Stamp;
  なまえ: string;
  kakutokuJouken: string;
}

export const STAMP_DEFINITIONS: StampDefinition[] = [
  { emoji: "⭐", なまえ: "きほんスタンプ", kakutokuJouken: "お手伝い完了" },
  { emoji: "🌟", なまえ: "かがやきスタンプ", kakutokuJouken: "連続3日完了" },
  { emoji: "💎", なまえ: "ダイヤスタンプ", kakutokuJouken: "週7日コンプリート" },
  { emoji: "🎉", なまえ: "かんせいスタンプ", kakutokuJouken: "今週の目標達成" },
];

// ------------------------------------------------------------
// 親設定
// ------------------------------------------------------------
export interface Oyasettei {
  /** 連動銘柄シンボル */
  symbol: string;
  /** 銘柄名 */
  symbolNamae: string;
  /** 変動幅リミッター（%、1〜50） */
  limitter: number;
  /** 週次入金額（円） */
  shuujiNyuukin: number;
  /** 最終入金日 */
  saishuu_nyuukinbi: string | null;
  /** 週次レポート受信設定 */
  shuujiReport: boolean;
  /** 作成日時 */
  sakuseiNiji: string;
  /** 最終更新日時 */
  koushinhiji: string;
}

// ------------------------------------------------------------
// 株価データ
// ------------------------------------------------------------
export interface KabukaData {
  /** 内部シンボル（例: N225） */
  symbol: string;
  /** 銘柄名 */
  なまえ: string;
  /** 現在株価 */
  kakaく: number | null;
  /** 前日終値 */
  zentsuhi: number | null;
  /** 変動率（%） */
  hendouritsu: number;
  /** 変動額（円） */
  hendougaku: number;
  /** 方向タイプ */
  hokouType: "あがった" | "さがった" | "たいら";
  /** 表情アイコン */
  hyoujou: "😊" | "😐" | "😟";
  /** 子ども向けメッセージ */
  kodomomessage: string;
  /** 更新日時 */
  koushinhiji: string;
  /** キャッシュデータか */
  cache: boolean;
}

// ------------------------------------------------------------
// 株価キャッシュ（localStorage保存用）
// ------------------------------------------------------------
export interface KabukaCache {
  [symbol: string]: {
    data: KabukaData;
    timestamp: number;
  };
}

// ------------------------------------------------------------
// お小遣い計算結果
// ------------------------------------------------------------
export interface OkozukaiKekkа {
  /** 計算前の運用残高 */
  unyouZandakaMae: number;
  /** 変動率（%） */
  hendouritsu: number;
  /** リミッター前変動額 */
  hendougakuGenkei: number;
  /** リミッター後変動額 */
  hendougakuAfterLimitter: number;
  /** リミッター適用されたか */
  limitterTekiyou: boolean;
  /** 計算後の運用残高 */
  unyouZandakaAto: number;
  /** 表情 */
  hyoujou: "😊" | "😐" | "😟";
}

// ------------------------------------------------------------
// 週次レポート
// ------------------------------------------------------------
export interface ShuujiReport {
  /** 対象週（ISO 8601 週番号） */
  week: string;
  /** お手伝い完了日数 */
  kanryouDays: number;
  /** 総獲得ポイント */
  soKakutokuPoints: number;
  /** 運用損益（円） */
  unyouSoneki: number;
  /** 運用損益率（%） */
  unyouSonekiRitsu: number;
  /** 入金額（円） */
  nyuukin: number;
}

// ------------------------------------------------------------
// 予測ゲーム
// ------------------------------------------------------------
export type YosokuSentaku = "あがる" | "さがる" | "かわらない";

export interface YosokuEntry {
  /** ユニークID */
  id: string;
  /** 予測日 (YYYY-MM-DD) — この日に予測した */
  yosokuDate: string;
  /** 答え合わせ対象日 (YYYY-MM-DD) — 翌日 */
  kotaeDate: string;
  /** 選択肢 */
  sentaku: YosokuSentaku;
  /** 理由（任意） */
  riyuu: string;
  /** 実際の結果（答え合わせ後に設定） */
  jissai: YosokuSentaku | null;
  /** 正解かどうか（答え合わせ後に設定） */
  seikai: boolean | null;
  /** 獲得ポイント */
  kakutokuPoints: number;
}

// ------------------------------------------------------------
// キャラクター育成ステージ
// ------------------------------------------------------------
export interface KaraStage {
  minPoints: number;
  emoji: string;
  namae: string;
}

export const KARA_STAGES: KaraStage[] = [
  { minPoints: 0,    emoji: "🥚", namae: "たまご" },
  { minPoints: 100,  emoji: "🐣", namae: "ひよこ" },
  { minPoints: 300,  emoji: "🐥", namae: "にわとり" },
  { minPoints: 600,  emoji: "🦆", namae: "あひる" },
  { minPoints: 1000, emoji: "🦉", namae: "ふくろう" },
  { minPoints: 2000, emoji: "🦅", namae: "わし" },
  { minPoints: 5000, emoji: "🐉", namae: "りゅう" },
];

// ------------------------------------------------------------
// localStorageキー定数
// ------------------------------------------------------------
export const STORAGE_KEYS = {
  KODOMO: "ouen-note:kodomo",
  OTETSUDAI: "ouen-note:otetsudai",
  KIROKU: "ouen-note:kiroku",
  SETTINGS: "ouen-note:settings",
  KABUKA_CACHE: "ouen-note:kabuka-cache",
  ZANDAKA_HISTORY: "ouen-note:zandaka-history",
  FURIKAERI: "ouen-note:furikaeri",
  MOKUHYO: "ouen-note:mokuhyo",
  YOSOKU: "ouen-note:yosoku",
  ONBOARDING: "ouen-note:onboarding",
} as const;

// ------------------------------------------------------------
// 残高履歴エントリ
// ------------------------------------------------------------
export interface ZandakuHistoryEntry {
  /** 日付 (YYYY-MM-DD) */
  date: string;
  /** 運用残高 */
  unyou: number;
  /** 使える残高 */
  tsukaeru: number;
}

// ------------------------------------------------------------
// 振り返りスタンプ
// ------------------------------------------------------------
export type FurikaeriStampEmoji = "😊" | "😤" | "🤔" | "💪";

export interface FurikaeriKiroku {
  id: string;
  /** 日付 (YYYY-MM-DD) */
  date: string;
  stamp: FurikaeriStampEmoji;
  label: string;
}

// ------------------------------------------------------------
// 目標設定
// ------------------------------------------------------------
export interface Mokuhyo {
  id: string;
  /** 何を買うか */
  nani: string;
  /** 目標金額 */
  mokuhyoGaku: number;
  /** 作成日時 */
  sakuseiNiji: string;
}

// ------------------------------------------------------------
// 初期デフォルトデータ
// ------------------------------------------------------------
export const DEFAULT_OTETSUDAI: Omit<Otetsudai, "id" | "sakuseiNiji">[] = [
  { なまえ: "ふろそうじ", points: 50, kurikaeshi: "まいにち", kanryou: false, kanryouNiji: null, yuukou: true },
  { なまえ: "はいぜん", points: 30, kurikaeshi: "まいにち", kanryou: false, kanryouNiji: null, yuukou: true },
  { なまえ: "あさごはんのじゅんび", points: 20, kurikaeshi: "まいにち", kanryou: false, kanryouNiji: null, yuukou: true },
  { なまえ: "へやのかたづけ", points: 40, kurikaeshi: "まいにち", kanryou: false, kanryouNiji: null, yuukou: true },
];

export const DEFAULT_SETTINGS: Omit<Oyasettei, "sakuseiNiji" | "koushinhiji"> = {
  symbol: "N225",
  symbolNamae: "日経平均株価",
  limitter: 10,
  shuujiNyuukin: 1000,
  saishuu_nyuukinbi: null,
  shuujiReport: false,
};
