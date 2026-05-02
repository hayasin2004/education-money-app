"use client";

import { useState } from "react";
import { SECTION, FAQ } from "./DESIGN_TOKENS";

const FAQ_ITEMS = [
  {
    q: "何歳から使えますか？",
    a: "小学校低学年（6〜7歳）から使えるよう設計しています。ひらがな・やさしい漢字を中心にした表示で、親子一緒に楽しめます。",
  },
  {
    q: "本物のお金や株式を扱いますか？",
    a: "いいえ。実際の金融取引は一切行いません。日経平均の値動きを参考にしたシミュレーションのみです。安心してお子さまに使わせてください。",
  },
  {
    q: "無料で使えますか？",
    a: "基本機能はすべて無料でお使いいただけます。登録・インストール不要でブラウザからすぐにはじめられます。",
  },
  {
    q: "株価はリアルタイムですか？",
    a: "現在は日経平均の前日終値を参照しています。毎朝更新されるため、「昨日の株はどうだった？」という朝の会話にぴったりです。",
  },
  {
    q: "親がいないと使えませんか？",
    a: "子どもだけでもお手伝いの記録・確認はできます。ただし投資設定や振り返りは、できれば親子一緒に行うことをおすすめします。",
  },
] as const;

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section className={FAQ.section}>
      <div className={FAQ.inner}>
        {/* ラベル */}
        <span className={SECTION.badge}>よくある質問</span>

        {/* 見出し */}
        <h2 className={SECTION.heading}>FAQ</h2>

        {/* アコーディオン */}
        <ul className={FAQ.list}>
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <li key={item.q} className={FAQ.item}>
                <button
                  className={FAQ.question}
                  onClick={() => toggle(index)}
                  aria-expanded={isOpen}
                >
                  <span className={FAQ.questionText}>Q. {item.q}</span>
                  <span
                    className={FAQ.chevron}
                    style={{
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                    aria-hidden="true"
                  >
                    ▼
                  </span>
                </button>
                {isOpen && (
                  <p className={FAQ.answer}>A. {item.a}</p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
