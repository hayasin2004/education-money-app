/**
 * DESIGN_TOKENS.ts
 *
 * おうえんノート LP デザイン差し替え用定数ファイル
 * デザインを変更するときはこのファイルだけ編集してください。
 */

// ─── セクション共通 ───────────────────────────────────────────
export const SECTION = {
  wrapper: "w-full px-4 py-16 md:py-24",
  inner: "max-w-3xl mx-auto",
  heading:
    "text-3xl md:text-4xl font-black text-text-main tracking-tight leading-tight",
  subheading: "text-lg md:text-xl text-text-sub mt-3 leading-relaxed",
  badge:
    "inline-block mb-4 px-4 py-1 rounded-tag border-2 border-border bg-primary text-text-main text-sm font-bold shadow-neo-sm",
} as const;

// ─── ヒーローセクション ─────────────────────────────────────────
export const HERO = {
  section: "w-full px-4 pt-20 pb-16 md:pt-28 md:pb-24 bg-base",
  inner: "max-w-3xl mx-auto text-center",
  eyebrow:
    "inline-block mb-5 px-4 py-1 rounded-tag border-2 border-border bg-primary text-text-main text-sm font-bold shadow-neo-sm",
  heading:
    "text-4xl md:text-5xl font-black text-text-main tracking-tight leading-tight",
  subheading:
    "mt-5 text-lg md:text-xl text-text-sub leading-relaxed max-w-xl mx-auto",
  ctaPrimary:
    "inline-block mt-8 px-8 py-4 bg-accent text-white font-black text-lg rounded-btn border-3 border-border shadow-neo-accent hover:translate-y-[-2px] hover:shadow-neo-lg transition-all duration-150",
  ctaSecondary:
    "inline-block mt-4 text-sm text-text-sub underline underline-offset-2 hover:text-text-main transition-colors duration-150",
  visual:
    "mt-12 mx-auto w-full max-w-sm h-64 rounded-neoPop border-4 border-border shadow-neo-lg bg-primary flex items-center justify-center",
  visualInner: "text-6xl select-none",
} as const;

// ─── 特徴セクション ─────────────────────────────────────────────
export const FEATURES = {
  section: "w-full px-4 py-16 md:py-24 bg-white border-y-4 border-border",
  inner: "max-w-3xl mx-auto",
  grid: "mt-10 grid grid-cols-1 md:grid-cols-3 gap-6",
  card: "card-neo p-6 flex flex-col gap-3 hover:translate-y-[-3px] transition-transform duration-150",
  iconWrapper:
    "w-14 h-14 rounded-neoPop border-3 border-border bg-primary shadow-neo-sm flex items-center justify-center text-2xl select-none",
  cardTitle: "text-lg font-black text-text-main",
  cardDesc: "text-sm text-text-sub leading-relaxed",
} as const;

// ─── 使い方セクション ───────────────────────────────────────────
export const HOW_IT_WORKS = {
  section: "w-full px-4 py-16 md:py-24 bg-base",
  inner: "max-w-3xl mx-auto",
  steps: "mt-10 flex flex-col gap-8",
  stepRow: "flex items-start gap-5",
  stepNumber:
    "flex-shrink-0 w-12 h-12 rounded-full border-3 border-border bg-primary shadow-neo-sm flex items-center justify-center text-xl font-black text-text-main",
  stepBody: "flex flex-col gap-1 pt-1",
  stepTitle: "text-lg font-black text-text-main",
  stepDesc: "text-sm text-text-sub leading-relaxed",
  connector: "ml-6 w-0.5 h-6 bg-border",
} as const;

// ─── FAQセクション ──────────────────────────────────────────────
export const FAQ = {
  section: "w-full px-4 py-16 md:py-24 bg-white border-y-4 border-border",
  inner: "max-w-2xl mx-auto",
  list: "mt-10 flex flex-col gap-4",
  item: "card-neo overflow-hidden",
  question:
    "w-full flex items-center justify-between gap-3 px-5 py-4 text-left font-bold text-text-main hover:bg-primary/10 transition-colors duration-150",
  questionText: "flex-1 text-base",
  chevron: "flex-shrink-0 text-lg font-black transition-transform duration-200",
  answer: "px-5 pb-4 text-sm text-text-sub leading-relaxed",
} as const;

// ─── CTAセクション ──────────────────────────────────────────────
export const CTA = {
  section: "w-full px-4 py-16 md:py-24 bg-base",
  inner:
    "max-w-2xl mx-auto text-center bg-primary border-4 border-border rounded-neoPop shadow-neo-lg p-10 md:p-14",
  heading: "text-3xl md:text-4xl font-black text-text-main tracking-tight",
  sub: "mt-4 text-base text-text-main/70 leading-relaxed",
  button:
    "inline-block mt-8 px-10 py-4 bg-accent text-white font-black text-lg rounded-btn border-3 border-border shadow-neo-accent hover:translate-y-[-2px] hover:shadow-neo-lg transition-all duration-150",
  note: "mt-4 text-xs text-text-main/60",
} as const;

// ─── フッター ───────────────────────────────────────────────────
export const FOOTER = {
  wrapper:
    "w-full px-4 py-8 border-t-4 border-border bg-text-main text-white text-center",
  copy: "text-xs text-white/50",
} as const;
