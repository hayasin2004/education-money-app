import { SECTION, FEATURES } from "./DESIGN_TOKENS";

const FEATURE_ITEMS = [
  {
    icon: "🏡",
    title: "お手伝いでポイント獲得",
    desc: "食器洗い・掃除・買い物など、家のお手伝いをするたびポイントが貯まります。達成感で自然とやる気UP。",
  },
  {
    icon: "📈",
    title: "株価連動でお小遣いが増減",
    desc: "貯めたポイントを「投資」すると、日経平均の動きに合わせてお小遣いが変動。リアルな経済を体感できます。",
  },
  {
    icon: "👨‍👩‍👧",
    title: "親子で一緒に振り返り",
    desc: "グラフで収支をひと目確認。「今日の株はなぜ下がったの？」を会話のきっかけに。",
  },
] as const;

export default function FeaturesSection() {
  return (
    <section className={FEATURES.section}>
      <div className={FEATURES.inner}>
        {/* ラベル */}
        <span className={SECTION.badge}>3つの特徴</span>

        {/* 見出し */}
        <h2 className={SECTION.heading}>
          楽しみながら、
          <br />
          お金の感覚が身につく
        </h2>
        <p className={SECTION.subheading}>
          ゲーム感覚で続けられる設計で、
          小学生から使いはじめられます。
        </p>

        {/* カードグリッド */}
        <div className={FEATURES.grid}>
          {FEATURE_ITEMS.map((item) => (
            <div key={item.title} className={FEATURES.card}>
              <div className={FEATURES.iconWrapper} aria-hidden="true">
                {item.icon}
              </div>
              <p className={FEATURES.cardTitle}>{item.title}</p>
              <p className={FEATURES.cardDesc}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
