import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'がんばりリスト',
  description: 'お手伝いタスクを完了してポイントをゲット。つかう・うんようするを選んでお金の使い方を学ぼう。',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
