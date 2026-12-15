import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ensureSeeded } from '@/lib/ensure-seeded';
import { getAdminSession } from '@/lib/auth';
import { slugify } from '@/lib/slugify';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await ensureSeeded();
    const serviceId = request.nextUrl.searchParams.get('serviceId') || undefined;

    const res = serviceId
      ? await query(
          `SELECT s."id", s."name", s."slug", s."description", s."sortOrder", s."serviceId"
           FROM "Subcategory" s
           WHERE s."serviceId" = $1
           ORDER BY s."sortOrder" ASC, s."createdAt" ASC`,
          [serviceId]
        )
      : await query(
          `SELECT s."id", s."name", s."slug", s."description", s."sortOrder", s."serviceId"
           FROM "Subcategory" s
           JOIN "Service" sv ON sv."id" = s."serviceId"
           ORDER BY sv."sortOrder" ASC, s."sortOrder" ASC, s."createdAt" ASC`
        );

    return NextResponse.json({ subcategories: res.rows });
  } catch (error) {
    console.error('Subcategories GET error:', error);
    return NextResponse.json(
      { error: 'Failed to load subcategories.' },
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
    const serviceId =
      typeof body.serviceId === 'string' ? body.serviceId.trim() : '';
    const description =
      typeof body.description === 'string' ? body.description.trim() : '';

    if (!name || !serviceId) {
      return NextResponse.json(
        { error: 'Subcategory name and parent service are required.' },
        { status: 400 }
      );
    }

    const parent = await query(
      `SELECT "id" FROM "Service" WHERE "id" = $1 LIMIT 1`,
      [serviceId]
    );
    if (!parent.rowCount) {
      return NextResponse.json(
        { error: 'Selected service does not exist.' },
        { status: 404 }
      );
    }

    const countRes = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM "Subcategory" WHERE "serviceId" = $1`,
      [serviceId]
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
        await query(
          `SELECT 1 FROM "Subcategory" WHERE "serviceId" = $1 AND "slug" = $2 LIMIT 1`,
          [serviceId, slug]
        )
      ).rowCount
    ) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const id = randomUUID();
    const res = await query(
      `INSERT INTO "Subcategory" ("id", "name", "slug", "description", "sortOrder", "serviceId", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
       RETURNING "id", "name", "slug", "description", "sortOrder", "serviceId"`,
      [id, name, slug, description, sortOrder, serviceId]
    );

    return NextResponse.json({ subcategory: res.rows[0] }, { status: 201 });
  } catch (error) {
    console.error('Subcategories POST error:', error);
    return NextResponse.json(
      { error: 'Failed to create subcategory.' },
      { status: 500 }
    );
  }
}
