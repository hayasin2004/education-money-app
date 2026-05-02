# おうえんノート — CLAUDE.md

> このファイルは Claude Code (およびサブエージェント) が自律開発を行う際の
> 唯一の信頼できる設計ドキュメントです。変更は必ずここに反映してください。

---

## 1. プロジェクト概要

**おうえんノート** は、親子で楽しめる「株価連動おこづかいアプリ」です。
お子さんが日々のお手伝いをこなしながら、実際の株価に連動したおこづかいを受け取り、
投資・貯蓄の概念を体験的に学べます。

- **ターゲットユーザー**: 小学生とその保護者
- **GitHub**: https://github.com/hayasin2004/education-money-app.git
- **UI 言語**: **日本語のみ**（ひらがな・カタカナを優先）

---

## 2. 技術スタック

| レイヤー | 技術 |
|---|---|
| フレームワーク | Next.js 14 App Router |
| 言語 | TypeScript (strict) |
| スタイル | Tailwind CSS + NeoPop デザインシステム |
| データ永続化 | localStorage（DB 未定） |
| テスト | Node.js built-in `node:test` (`.mjs`) |
| PWA | manifest.json + sw.js |

---

## 3. NeoPop デザインシステム

このプロジェクトは **NeoPop** スタイルを採用しています。以下のルールを厳守してください。

### カラートークン (`DESIGN_TOKENS.ts`)

```typescript
export const DESIGN_TOKENS = {
  yellow:  '#FFD600',   // メインアクセント・PWA テーマカラー
  red:     '#FF4E4E',   // 警告・削除
  blue:    '#4ECBFF',   // 情報・リンク
  black:   '#000000',   // ボーダー・テキスト
  white:   '#FFFFFF',   // 背景
} as const;
```

スタイル変更は **必ず `DESIGN_TOKENS.ts` を経由** すること。
ハードコードしたカラー値を直接 Tailwind クラスに書くことは禁止。

### CSS ユーティリティクラス (`globals.css`)

```css
/* globals.css に定義済み — 変更前に必ず確認 */
.neo-btn     /* NeoPop ボタン: 太ボーダー + 3D シャドウ */
.neo-card    /* NeoPop カード: border-4 border-black + box-shadow */
.neo-heading /* NeoPop 見出し: 太字 + 黄色背景 */
```

### 基本スタイルルール

- ボーダー: `border-4 border-black`（細いボーダー禁止）
- シャドウ: `box-shadow: 4px 4px 0px #000`（3D 効果）
- フォント: `Noto Sans JP`（子ども向け読みやすさ優先）
- アニメーション: `transform: translate(-2px, -2px)` on hover

---

## 4. 日本語 UI ルール（最重要）

> **⚠️ ユーザー向けテキストはすべて日本語で記述すること**

- ボタン・ラベル・エラーメッセージ・ツールチップ → 日本語
- お子さん向けテキスト → ひらがな・カタカナを優先
- 保護者向けテキスト → 通常の日本語
- コード内のコメント → 英語 OK
- 変数名・関数名 → 英語（キャメルケース）

---

## 5. 主要コンポーネント

| コンポーネント | 役割 |
|---|---|
| `YosokuGame` | 株価予測ゲーム（上がる/下がる） |
| `KaraGrowth` | キャラクター成長アニメーション（7 段階） |
| `ZandakuGraph` | 残高推移グラフ |
| `DataExport` | データエクスポート（CSV/JSON） |
| `BottomNav` | 画面下部ナビゲーション（モバイル） |

### KaraGrowth の 7 段階

```
1: たまご → 2: ひよこ → 3: こどり → 4: とり
5: おおとり → 6: ほのおのとり → 7: でんせつのとり
```

残高に応じて段階が変わります（閾値は `KaraGrowth.tsx` 内定数）。

---

## 6. API エンドポイント

| パス | 役割 | 備考 |
|---|---|---|
| `/api/株価` | Yahoo Finance 株価取得 | 15 分キャッシュ |
| `/api/計算` | おこづかい計算ロジック | |
| `/api/お手伝い完了` | お手伝い完了記録 | |
| `/api/解説` | 株価・金融用語解説 | |

**`/api/株価` キャッシュ設定:**

```typescript
// route.ts
export const revalidate = 900; // 15 分 = 900 秒
```

---

## 7. localStorage アーキテクチャ

### SSR セーフパターン（必須）

```typescript
// NG: サーバーサイドでクラッシュする
const data = JSON.parse(localStorage.getItem('ouen-data') ?? '{}');

// OK: クライアントのみで実行
const [data, setData] = useState<OuenData | null>(null);
useEffect(() => {
  const raw = localStorage.getItem('ouen-data');
  setData(raw ? JSON.parse(raw) : defaultData);
}, []);
```

### データ構造（将来の DB 移行を考慮）

```typescript
interface OuenData {
  version: '1.0';           // スキーマバージョン管理
  children: Child[];
  transactions: Transaction[];
  settings: AppSettings;
}
```

- `version` フィールドは必須（マイグレーション用）
- 配列型フィールドは初期値を `[]` に設定
- `null` ではなく `undefined` を使用（JSON シリアライズ対応）

---

## 8. 通知システム (`notification.ts`)

React Native 移行を考慮した **差し替え可能なインターフェース** になっています。

```typescript
// notification.ts — このインターフェースを変更しないこと
export interface NotificationService {
  send(title: string, body: string): Promise<void>;
  schedule(title: string, body: string, at: Date): Promise<void>;
  cancel(id: string): Promise<void>;
}
```

Web 実装は `WebNotificationService`、
React Native 移行時は `RNNotificationService` に差し替えるだけで動作します。

---

## 9. React Native 移行ガイド

将来のネイティブアプリ化に備えたパターンが文書化されています。

| Web | React Native |
|---|---|
| `localStorage.getItem` | `AsyncStorage.getItem` |
| `fetch('/api/...')` | `axios.get('https://api.example.com/...')` |
| `useRouter` (Next.js) | `useNavigation` (React Navigation) |
| `<img>` | `<Image>` (react-native) |
| CSS クラス | StyleSheet.create |

---

## 10. PWA 設定

```
public/
  manifest.json   # theme_color: #FFD600
  sw.js           # Service Worker（オフラインキャッシュ）
  og-image.png    # ⚠️ 未作成（要対応）
  icon-192.png    # ⚠️ 未作成（要対応）
  icon-512.png    # ⚠️ 未作成（要対応）
```

**⚠️ 既知の問題:**
- `og-image.png` と アイコン PNG が未作成 → OGP・PWA アイコンが表示されない
- `/app` ルートが 404 → `app/app/page.tsx` を確認・作成すること

---

## 11. サブエージェント開発パターン

```
1. design agent   → NeoPop デザイン・コンポーネント設計
2. impl agent     → 実装（日本語 UI ルール厳守）
3. test agent     → node:test でテスト作成・実行
```

---

## 12. トークン効率化ルール

| 用途 | 推奨モデル |
|---|---|
| 単純なファイル操作・リネーム | claude-haiku-4-5 |
| 実装・UI 作成 | claude-sonnet-4-6 |
| アーキテクチャ判断 | claude-opus-4-6 |

---

## 13. テスト規約

```bash
# npm 403 エラー回避のため Jest は使用しない
node --test tests/**/*.test.mjs
```

---

## 14. Git / GitHub

- **リポジトリ**: https://github.com/hayasin2004/education-money-app.git
- **PAT**: `<YOUR_GITHUB_PAT>`
- push コマンド例:

```bash
git remote set-url origin https://<YOUR_GITHUB_PAT>@github.com/hayasin2004/education-money-app.git
git push origin main
```

---

## 15. 環境変数 (.env.local)

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
YAHOO_FINANCE_API_KEY=
```

---

## 16. 未対応タスク（TODO）

- [ ] `og-image.png` 作成（1200x630px, #FFD600 背景）
- [ ] `icon-192.png` / `icon-512.png` 作成
- [ ] `/app` ルート 404 修正（`app/app/page.tsx` 確認）
- [ ] DB 選定・localStorage からの移行計画

---

*Last updated: 2026-05-02*
