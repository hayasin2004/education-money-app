import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'みまもり設定',
  description: 'あんしんリミッター・お小遣い入金・タスク管理など、親向けの設定画面です。',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
