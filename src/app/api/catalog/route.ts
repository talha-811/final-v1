import { NextResponse } from 'next/server';
import { getCatalogFromDb } from '@/lib/db';
import { ensureSeeded } from '@/lib/ensure-seeded';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureSeeded();
    const { services, settings } = await getCatalogFromDb();
    return NextResponse.json({ services, settings });
  } catch (error) {
    console.error('Catalog fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to load catalog.' },
      { status: 500 }
    );
  }
}
