import type { Metadata } from "next";

import HeroSection from "./components/HeroSection";
import FeaturesSection from "./components/FeaturesSection";
import HowItWorksSection from "./components/HowItWorksSection";
import FaqSection from "./components/FaqSection";
import CtaSection from "./components/CtaSection";

const BASE_URL = 'https://education-money-app-git-main-hayasin2004s-projects.vercel.app';

// ─── SEO / OGP ─────────────────────────────────────────────────
export const metadata: Metadata = {
  title: "おうえんノート｜親子で学ぶ、株価連動お小遣い帳",
  description:
    "お手伝いで稼いで、株に投資。日経平均と連動したお小遣い管理で、子どもがお金の動きを体感できる学習アプリ。登録不要・無料で今すぐ始められます。",
  keywords: [
    'おこづかい',
    'こどもの金融教育',
    'お手伝いアプリ',
    '株式学習',
    '子供用アプリ',
    '小学生 お金',
    '金融教育 無料',
  ],
  alternates: {
    canonical: '/lp',
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: "おうえんノート｜親子で学ぶ、株価連動お小遣い帳",
    description:
      "お手伝いで稼いで、株に投資。日経平均と連動したお小遣い管理で、子どもがお金の動きを体感できる学習アプリ。登録不要・無料で今すぐ始められます。",
    url: `${BASE_URL}/lp`,
    siteName: "おうえんノート",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "おうえんノート — 親子で学ぶ株価連動お小遣い帳",
      },
    ],
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "おうえんノート｜親子で学ぶ、株価連動お小遣い帳",
    description:
      "お手伝いで稼いで、株に投資。日経平均と連動したお小遣い管理で、子どもがお金の動きを体感できる学習アプリ。登録不要・無料で今すぐ始められます。",
    images: ["/og-image.svg"],
  },
};

// ─── JSON-LD (SoftwareApplication) ─────────────────────────────
const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "おうえんノート",
  description:
    "お手伝いで稼いで、株に投資。日経平均と連動したお小遣い管理で、子どもがお金の動きを体感できる学習アプリ。",
  applicationCategory: "EducationApplication",
  operatingSystem: "Web",
  inLanguage: "ja",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "JPY",
  },
  url: `${BASE_URL}/lp`,
  image: `${BASE_URL}/og-image.svg`,
};

// ─── JSON-LD (FAQPage) ──────────────────────────────────────────
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "おうえんノートは無料で使えますか？",
      acceptedAnswer: {
        "@type": "Answer",
        text: "はい、おうえんノートは完全無料でお使いいただけます。ダウンロードや会員登録も不要で、ブラウザからすぐに始められます。",
      },
    },
    {
      "@type": "Question",
      name: "何歳の子どもにおすすめですか？",
      acceptedAnswer: {
        "@type": "Answer",
        text: "主に小学生（6〜12歳）を対象としています。ひらがな・カタカナを中心とした表示で、低学年のお子さんにも使いやすい設計です。",
      },
    },
    {
      "@type": "Question",
      name: "株価とお小遣いはどのように連動しますか？",
      acceptedAnswer: {
        "@type": "Answer",
        text: "日経平均株価の騰落率に応じて、お子さんの「運用中」のお小遣いが増減します。リミッター機能で大きな損失も防ぎながら、お金の動きをリアルに体感できます。",
      },
    },
    {
      "@type": "Question",
      name: "個人情報やデータはどこに保存されますか？",
      acceptedAnswer: {
        "@type": "Answer",
        text: "すべてのデータはお使いのデバイスのブラウザ（localStorage）に保存されます。サーバーへの個人情報の送信は一切ありません。",
      },
    },
  ],
};

// ─── Page (Server Component) ────────────────────────────────────
export default function LpPage() {
  return (
    <>
      {/* JSON-LD: SoftwareApplication */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      {/* JSON-LD: FAQPage */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <main>
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <FaqSection />
        <CtaSection />
      </main>
    </>
  );
}
