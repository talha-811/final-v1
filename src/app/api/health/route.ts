import { NextResponse } from 'next/server';
import { query, resolveDatabaseUrl } from '@/lib/db';
import { ensureSeeded } from '@/lib/ensure-seeded';

export const dynamic = 'force-dynamic';

export async function GET() {
  const dbUrl = resolveDatabaseUrl();
  if (!dbUrl) {
    return NextResponse.json(
      {
        ok: false,
        database: 'not_configured',
        message:
          'Connect Supabase in Vercel Storage or add DATABASE_URL / POSTGRES_URL in Environment Variables.',
      },
      { status: 503 }
    );
  }

  try {
    await ensureSeeded();
    const [svcRes, subRes, prodRes] = await Promise.all([
      query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM "Service"`),
      query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM "Subcategory"`
      ),
      query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM "Product"`),
    ]);

    return NextResponse.json({
      ok: true,
      database: dbUrl.includes('supabase') ? 'supabase' : 'postgresql',
      counts: {
        services: Number(svcRes.rows[0]?.count || '0'),
        subcategories: Number(subRes.rows[0]?.count || '0'),
        products: Number(prodRes.rows[0]?.count || '0'),
      },
    });
  } catch (error) {
    console.error('Health check failed:', error);
    return NextResponse.json(
      {
        ok: false,
        database: 'connection_error',
        message:
          error instanceof Error ? error.message : 'Unable to connect to database.',
      },
      { status: 500 }
    );
  }
}
