import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import AdminNav from '@/components/AdminNav';

/** Protected admin shell — every page under /admin/(protected) requires a
 *  valid server-side session (the route guard is only the first check). */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');
  return (
    <div className="admin-shell">
      <AdminNav email={session.email} />
      <main className="admin-main">{children}</main>
    </div>
  );
}
