import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import BottomNav from "@/app/components/BottomNav";

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-noto-sans-jp",
});

const BASE_URL = 'https://education-money-app-git-main-hayasin2004s-projects.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  alternates: {
    canonical: '/',
  },
  title: {
    default: 'おうえんノート | こどもとまなぶ おこづかいアプリ',
    template: '%s | おうえんノート',
  },
  description:
    'お手伝いで稼いで、株に投資。日経平均と連動したお小遣い管理で、小学生がお金の動きを体感できる無料の学習アプリ。親子で金融教育を始めよう。',
  keywords: [
    'おこづかい',
    'こどもの金融教育',
    'お手伝いアプリ',
    '株式学習',
    '子供用アプリ',
    '小学生 お金',
    '金融教育 無料',
  ],
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
  },
  robots: {
    index: true,
    follow: true,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "おうえんノート",
  },
  openGraph: {
    title: 'おうえんノート | こどもとまなぶ おこづかいアプリ',
    description:
      'お手伝いで稼いで、株に投資。日経平均と連動したお小遣い管理で、小学生がお金の動きを体感できる無料の学習アプリ。親子で金融教育を始めよう。',
    url: BASE_URL,
    locale: 'ja_JP',
    type: 'website',
    siteName: 'おうえんノート',
    images: [
      {
        url: '/og-image.svg',
        width: 1200,
        height: 630,
        alt: 'おうえんノート — こどもとまなぶ おこづかいアプリ',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'おうえんノート | こどもとまなぶ おこづかいアプリ',
    description:
      'お手伝いで稼いで、株に投資。日経平均と連動したお小遣い管理で、小学生がお金の動きを体感できる無料の学習アプリ。',
    images: ['/og-image.svg'],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#FFD600",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" className={notoSansJP.variable}>
      <body className="bg-base font-sans">
        {/* アプリコンテナ（スマホ幅で中央寄せ） */}
        <div className="min-h-screen max-w-app mx-auto relative pb-20">
          {children}
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
