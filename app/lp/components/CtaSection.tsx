import { CTA, FOOTER } from "./DESIGN_TOKENS";

export default function CtaSection() {
  return (
    <>
      {/* ── CTA ── */}
      <section className={CTA.section}>
        <div className={CTA.inner}>
          <h2 className={CTA.heading}>
            今日から、親子で
            <br />
            お金を学ぼう。
          </h2>
          <p className={CTA.sub}>
            登録不要・無料・ブラウザで今すぐ使えます。
          </p>
          <a href="/app" className={CTA.button}>
            無料ではじめる →
          </a>
          <p className={CTA.note}>
            ※ 本アプリは金融商品の売買を行いません。教育目的のシミュレーションです。
          </p>
        </div>
      </section>

      {/* ── フッター ── */}
      <footer className={FOOTER.wrapper}>
        <p className={FOOTER.copy}>
          © {new Date().getFullYear()} おうえんノート. All rights reserved.
        </p>
      </footer>
    </>
  );
}
