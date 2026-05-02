'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';

const NAV_ITEMS = [
  { label: 'ノート🏠', href: '/' },
  { label: 'がんばり✅', href: '/がんばりリスト' },
  { label: 'みまもり⚙️', href: '/みまもり' },
  { label: 'きろく📒', href: '/きろく' },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 max-w-app mx-auto pb-safe z-50"
      style={{
        backgroundColor: 'var(--color-white)',
        borderTop: 'var(--border-strong)',
      }}
    >
      <div className="flex justify-around py-2">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-all"
              style={{
                fontWeight: isActive ? 700 : 400,
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-sub)',
                textDecoration: 'none',
              }}
            >
              <span className="text-sm">{item.label}</span>
              {isActive && (
                <div
                  className="w-4 h-1 rounded-full"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
