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
    const subcategoryId =
      request.nextUrl.searchParams.get('subcategoryId') || undefined;

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (subcategoryId) {
      params.push(subcategoryId);
      conditions.push(`p."subcategoryId" = $${params.length}`);
    }
    if (serviceId) {
      params.push(serviceId);
      conditions.push(`sub."serviceId" = $${params.length}`);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const res = await query(
      `SELECT p."id", p."name", p."slug", p."description", p."packaging",
              p."features", p."imageUrl", p."isFeatured", p."sortOrder", p."subcategoryId"
       FROM "Product" p
       JOIN "Subcategory" sub ON sub."id" = p."subcategoryId"
       JOIN "Service" svc ON svc."id" = sub."serviceId"
       ${whereClause}
       ORDER BY svc."sortOrder" ASC, sub."sortOrder" ASC, p."sortOrder" ASC, p."createdAt" ASC`,
      params
    );

    return NextResponse.json({ products: res.rows });
  } catch (error) {
    console.error('Products GET error:', error);
    return NextResponse.json(
      { error: 'Failed to load products.' },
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
    const subcategoryId =
      typeof body.subcategoryId === 'string' ? body.subcategoryId.trim() : '';
    const description =
      typeof body.description === 'string' ? body.description.trim() : '';
    const packaging =
      typeof body.packaging === 'string' ? body.packaging.trim() : '';
    const imageUrl =
      typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
    const isFeatured = Boolean(body.isFeatured);
    const features: string[] = Array.isArray(body.features)
      ? body.features
          .map((item: unknown) => (typeof item === 'string' ? item.trim() : ''))
          .filter(Boolean)
      : [];

    if (!name || !subcategoryId) {
      return NextResponse.json(
        { error: 'Product name and subcategory are required.' },
        { status: 400 }
      );
    }

    const subExists = await query(
      `SELECT "id" FROM "Subcategory" WHERE "id" = $1 LIMIT 1`,
      [subcategoryId]
    );
    if (!subExists.rowCount) {
      return NextResponse.json(
        { error: 'Selected subcategory does not exist.' },
        { status: 404 }
      );
    }

    const countRes = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM "Product" WHERE "subcategoryId" = $1`,
      [subcategoryId]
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
          `SELECT 1 FROM "Product" WHERE "subcategoryId" = $1 AND "slug" = $2 LIMIT 1`,
          [subcategoryId, slug]
        )
      ).rowCount
    ) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const id = randomUUID();
    const res = await query(
      `INSERT INTO "Product" ("id", "name", "slug", "description", "packaging", "features", "imageUrl", "isFeatured", "sortOrder", "subcategoryId", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
       RETURNING "id", "name", "slug", "description", "packaging", "features", "imageUrl", "isFeatured", "sortOrder", "subcategoryId"`,
      [
        id,
        name,
        slug,
        description,
        packaging,
        features,
        imageUrl,
        isFeatured,
        sortOrder,
        subcategoryId,
      ]
    );

    return NextResponse.json({ product: res.rows[0] }, { status: 201 });
  } catch (error) {
    console.error('Products POST error:', error);
    return NextResponse.json(
      { error: 'Failed to create product.' },
      { status: 500 }
    );
  }
}
