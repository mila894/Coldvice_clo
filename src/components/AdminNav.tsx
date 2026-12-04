'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/lib/actions';

const ITEMS = [
  { href: '/admin', label: 'DASHBOARD' },
  { href: '/admin/products', label: 'PRODUCTS' },
  { href: '/admin/inventory', label: 'INVENTORY' },
  { href: '/admin/publishing', label: 'PUBLISHING' },
  { href: '/admin/suppliers', label: 'SUPPLIERS' },
  { href: '/admin/marketing', label: 'MARKETING' },
  { href: '/admin/settings', label: 'SETTINGS' },
];

/** Admin navigation — sidebar on desktop, swipeable strip on phones. */
export default function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();
  return (
    <nav className="admin-nav">
      <Link className="logo" href="/admin">
        COLD<span>VICE</span>
      </Link>
      <div className="sec">COLDVICE HQ</div>
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`item${pathname === item.href ? ' on' : ''}`}
        >
          {item.label}
        </Link>
      ))}
      <div className="sec">SIGNED IN</div>
      <span className="item" style={{ color: 'var(--dim)', fontSize: 12 }}>
        {email}
      </span>
      <form action={logoutAction} style={{ padding: '12px 20px' }}>
        <button type="submit" className="btn ghost small">
          SIGN OUT
        </button>
      </form>
      <Link className="item" href="/">
        ← VIEW STOREFRONT
      </Link>
    </nav>
  );
}
