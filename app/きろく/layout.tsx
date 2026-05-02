import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'きろく',
  description: 'お手伝いの記録と振り返りスタンプ一覧。',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
