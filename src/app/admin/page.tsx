import React from 'react';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { getCatalogFromDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/ensure-seeded';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  await ensureSeeded();
  const { services, settings } = await getCatalogFromDb();

  return (
    <AdminDashboardClient
      adminEmail={session.email}
      initialServices={services}
      initialSettings={settings}
    />
  );
}
