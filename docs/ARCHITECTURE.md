# おうえんノート — 技術設計

## 技術スタック

| 分類 | 技術 | バージョン | 理由 |
|------|------|-----------|------|
| フレームワーク | Next.js | 14 (App Router) | SSR不要だが将来拡張性・API Routesが便利 |
| 言語 | TypeScript | 5.x | 型安全・IDE補完 |
| スタイリング | Tailwind CSS | 3.x | NeoPop UIのユーティリティクラス管理 |
| 状態管理 | React useState / useReducer | - | 初期フェーズはシンプルに |
| データ永続化 | localStorage | - | 初期フェーズ（認証なし） |
| 株価データ | Yahoo Finance 非公式API | - | 無料・日本株対応 |
| フォント | Noto Sans JP（Google Fonts） | - | 日本語対応・読みやすい |

---

## ディレクトリ構成

```
ouen-note/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # ルートレイアウト（フォント・グローバルスタイル）
│   ├── globals.css               # CSS変数・NeoPop基本スタイル
│   ├── page.tsx                  # ホーム「きょうのノート」
│   ├── がんばりリスト/
│   │   └── page.tsx              # お手伝いリスト画面
│   ├── みまもり/
│   │   └── page.tsx              # 親設定画面
│   └── api/
│       ├── 株価/
│       │   └── route.ts          # 株価取得API
│       ├── 計算/
│       │   └── route.ts          # お小遣い残高計算API
│       └── お手伝い完了/
│           └── route.ts          # タスク完了・ポイント付与API
│
├── components/                   # 再利用コンポーネント
│   ├── ui/
│   │   ├── カード.tsx            # NeoPop カードコンポーネント
│   │   ├── ボタン.tsx            # NeoPop ボタンコンポーネント
│   │   └── スタンプ.tsx          # お手伝いスタンプコンポーネント
│   ├── 株価表情.tsx              # 株価状況の表情アイコン
│   ├── お手伝いカード.tsx        # お手伝いタスクカード
│   └── ナビゲーション.tsx        # 下部ナビゲーションバー
│
├── hooks/
│   ├── use株価.ts                # 株価データ取得カスタムフック
│   ├── useお手伝い.ts            # お手伝いデータ管理フック
│   └── useLocalStorage.ts        # localStorageラッパーフック
│
├── lib/
│   ├── 株価.ts                   # 株価取得ユーティリティ
│   ├── お小遣い計算.ts           # お小遣い残高計算ロジック
│   └── storage.ts                # localStorageキー定数
│
├── types/
│   └── index.ts                  # 主要型定義
│
├── public/
│   └── icons/                    # スタンプ・アイコン素材
│
├── docs/                         # 設計ドキュメント（本ファイル群）
├── .env.local.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## データモデル（localStorage）

### キー一覧
```
ouen-note:kodomo      → Kodomo（子どもプロフィール・残高）
ouen-note:otetsudai   → Otetsudai[]（お手伝いタスク一覧）
ouen-note:kiroku      → Kiroku[]（完了履歴）
ouen-note:settings    → Oyasettei（親設定）
ouen-note:kabuka-cache → KabukaCache（株価キャッシュ）
```

### データ更新フロー
```
1. アプリ起動
   → localStorageから全データ読み込み
   → 株価APIから最新価格取得（キャッシュ: 15分）
   → お小遣い残高を再計算

2. お手伝い完了
   → Otetsudai.kanryou = true
   → Kodomo.pointZandaka += Otetsudai.points
   → Kiroku に記録追加

3. 日次処理（翌日初回起動時）
   → 前日終値 vs 当日株価で変動率を計算
   → 変動率 × Kodomo.うんようZandaka = 変動額（リミッター適用）
   → Kodomo.zandam 更新
```

---

## 株価データ取得

### エンドポイント（Yahoo Finance 非公式）
```
https://query1.finance.yahoo.com/v8/finance/chart/{symbol}?interval=1d&range=2d
```

### 対応シンボル
| 銘柄 | シンボル |
|------|---------|
| 日経平均 | `^N225` |
| トヨタ自動車 | `7203.T` |
| ソニーグループ | `6758.T` |
| 任天堂 | `7974.T` |
| ソフトバンクG | `9984.T` |

### フォールバック戦略
```
1. Yahoo Finance API 呼び出し
2. 失敗 → 前回キャッシュ値を使用（最大24時間）
3. キャッシュなし → モック値（±0%、表情: 😐）を返す
```

### キャッシュ戦略
- キャッシュ有効期限: 15分
- 保存先: localStorage（`ouen-note:kabuka-cache`）
- キャッシュ構造:
```typescript
{
  symbol: string;
  kakaku: number;        // 現在値
  zentsuhi: number;      // 前日終値
  hendouritsu: number;   // 変動率（%）
  koushinhiji: string;   // ISO 8601
}
```

---

## お小遣い計算ロジック

```
うんようZandaka（運用残高） = 子どもが「うんようする」に割り当てた金額
pointZandaka（ポイント残高） = お手伝いで獲得したポイントの累計

日次変動額 = うんようZandaka × (hendouritsu / 100)
リミッター適用: |日次変動額| ≤ うんようZandaka × (リミッター% / 100)

新残高 = うんようZandaka + 日次変動額（リミッター後）
```

---

## 将来の拡張ポイント

| 機能 | 技術候補 | 優先度 |
|------|---------|--------|
| 認証・マルチデバイス | NextAuth.js + Supabase | 中 |
| DB移行 | Supabase PostgreSQL | 中 |
| プッシュ通知 | Web Push API | 低 |
| 複数銘柄 | 既存API拡張で対応可 | 高 |
| 週次レポートPDF | react-pdf | 低 |

---

## セキュリティ考慮事項

- CORS: `/api/*` は同一オリジンのみ
- 株価APIは**サーバーサイド（API Route）で呼び出す**（ブラウザから直接叩かない）
- localStorageに個人情報は保存しない（名前はニックネームのみ）
- フェーズ2以降: 実際の金額データはサーバー側で管理
