import { SECTION, HOW_IT_WORKS } from "./DESIGN_TOKENS";

const STEPS = [
  {
    number: "1",
    title: "お手伝いを登録する",
    desc: "今日やったお手伝いをアプリに記録。種類ごとにポイントが設定されています。親子で一緒に決めることもできます。",
  },
  {
    number: "2",
    title: "ポイントを株に投資する",
    desc: "貯まったポイントを「投資」ボタンで運用開始。日経平均の動きに応じて、ポイントが増えたり減ったりします。",
  },
  {
    number: "3",
    title: "収支を振り返る",
    desc: "週ごと・月ごとのグラフで収支を確認。増えた理由・減った理由を親子で話し合うことで金融リテラシーが育ちます。",
  },
] as const;

export default function HowItWorksSection() {
  return (
    <section className={HOW_IT_WORKS.section}>
      <div className={HOW_IT_WORKS.inner}>
        {/* ラベル */}
        <span className={SECTION.badge}>使い方 3ステップ</span>

        {/* 見出し */}
        <h2 className={SECTION.heading}>
          はじめ方は
          <br />
          シンプルです
        </h2>
        <p className={SECTION.subheading}>
          複雑な設定は不要。スマホひとつで今日から使えます。
        </p>

        {/* ステップ一覧 */}
        <div className={HOW_IT_WORKS.steps}>
          {STEPS.map((step, index) => (
            <div key={step.number}>
              <div className={HOW_IT_WORKS.stepRow}>
                {/* 番号バッジ */}
                <div className={HOW_IT_WORKS.stepNumber} aria-hidden="true">
                  {step.number}
                </div>

                {/* テキスト */}
                <div className={HOW_IT_WORKS.stepBody}>
                  <p className={HOW_IT_WORKS.stepTitle}>{step.title}</p>
                  <p className={HOW_IT_WORKS.stepDesc}>{step.desc}</p>
                </div>
              </div>

              {/* コネクター（最後のステップ以外） */}
              {index < STEPS.length - 1 && (
                <div className={HOW_IT_WORKS.connector} aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
