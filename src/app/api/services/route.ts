import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getCatalogFromDb, query } from '@/lib/db';
import { ensureSeeded } from '@/lib/ensure-seeded';
import { getAdminSession } from '@/lib/auth';
import { slugify } from '@/lib/slugify';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureSeeded();
    const { services } = await getCatalogFromDb();
    return NextResponse.json({ services });
  } catch (error) {
    console.error('Services GET error:', error);
    return NextResponse.json(
      { error: 'Failed to load services.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureSeeded();
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const description =
      typeof body.description === 'string' ? body.description.trim() : '';
    const icon =
      typeof body.icon === 'string' && body.icon.trim()
        ? body.icon.trim()
        : 'layers';

    if (!name) {
      return NextResponse.json(
        { error: 'Service name is required.' },
        { status: 400 }
      );
    }

    const countRes = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM "Service"`
    );
    const sortOrder =
      typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
        ? body.sortOrder
        : Number(countRes.rows[0]?.count || '0') + 1;

    const baseSlug = slugify(name);
    let slug = baseSlug;
    let suffix = 2;
    while (
      (
        await query(`SELECT 1 FROM "Service" WHERE "slug" = $1 LIMIT 1`, [slug])
      ).rowCount
    ) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const id = randomUUID();
    const res = await query(
      `INSERT INTO "Service" ("id", "name", "slug", "description", "icon", "sortOrder", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
       RETURNING "id", "name", "slug", "description", "icon", "sortOrder"`,
      [id, name, slug, description, icon, sortOrder]
    );

    return NextResponse.json({ service: res.rows[0] }, { status: 201 });
  } catch (error) {
    console.error('Services POST error:', error);
    return NextResponse.json(
      { error: 'Failed to create service.' },
      { status: 500 }
    );
  }
}
