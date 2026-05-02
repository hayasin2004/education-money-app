import { HERO } from "./DESIGN_TOKENS";

export default function HeroSection() {
  return (
    <section className={HERO.section}>
      <div className={HERO.inner}>
        {/* バッジ */}
        <span className={HERO.eyebrow}>📊 親子で学ぶお金の教育アプリ</span>

        {/* 見出し */}
        <h1 className={HERO.heading}>
          お手伝いで稼いで、
          <br />
          株で増やそう。
        </h1>

        {/* サブコピー */}
        <p className={HERO.subheading}>
          おうえんノートは、日経平均と連動したお小遣い管理アプリ。
          <br />
          子どもが日常の中でお金の流れを体感できます。
        </p>

        {/* CTAボタン */}
        <div className="flex flex-col items-center gap-2">
          <a href="/app" className={HERO.ctaPrimary}>
            無料ではじめる →
          </a>
          <span className={HERO.ctaSecondary}>登録不要・すぐ使える</span>
        </div>

        {/* ビジュアル（プレースホルダー） */}
        <div className={HERO.visual} aria-hidden="true">
          <span className={HERO.visualInner}>📒</span>
        </div>
      </div>
    </section>
  );
}
