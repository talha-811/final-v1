import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAdminSession } from '@/lib/auth';
import { slugify } from '@/lib/slugify';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existingRes = await query<{
      id: string;
      name: string;
      slug: string;
      description: string;
      packaging: string;
      features: string[] | null;
      imageUrl: string;
      isFeatured: boolean;
      sortOrder: number;
      subcategoryId: string;
    }>(
      `SELECT "id", "name", "slug", "description", "packaging", "features",
              "imageUrl", "isFeatured", "sortOrder", "subcategoryId"
       FROM "Product" WHERE "id" = $1 LIMIT 1`,
      [id]
    );
    const existing = existingRes.rows[0];
    if (!existing) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const body = await request.json();
    const targetSubId =
      typeof body.subcategoryId === 'string' && body.subcategoryId.trim()
        ? body.subcategoryId.trim()
        : existing.subcategoryId;
    const nextName =
      typeof body.name === 'string' && body.name.trim()
        ? body.name.trim()
        : existing.name;
    let nextSlug = existing.slug;

    if (nextName !== existing.name || targetSubId !== existing.subcategoryId) {
      const baseSlug = slugify(nextName);
      let slug = baseSlug;
      let suffix = 2;
      while (
        (
          await query(
            `SELECT 1 FROM "Product" WHERE "subcategoryId" = $1 AND "slug" = $2 AND "id" <> $3 LIMIT 1`,
            [targetSubId, slug, id]
          )
        ).rowCount
      ) {
        slug = `${baseSlug}-${suffix++}`;
      }
      nextSlug = slug;
    }

    const nextDesc =
      typeof body.description === 'string'
        ? body.description.trim()
        : existing.description;
    const nextPack =
      typeof body.packaging === 'string'
        ? body.packaging.trim()
        : existing.packaging;
    const nextImg =
      typeof body.imageUrl === 'string'
        ? body.imageUrl.trim()
        : existing.imageUrl;
    const nextFeatured =
      typeof body.isFeatured === 'boolean'
        ? body.isFeatured
        : existing.isFeatured;
    const nextSort =
      typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
        ? body.sortOrder
        : existing.sortOrder;
    const nextFeatures = Array.isArray(body.features)
      ? body.features
          .map((item: unknown) => (typeof item === 'string' ? item.trim() : ''))
          .filter(Boolean)
      : existing.features ?? [];

    const res = await query(
      `UPDATE "Product"
       SET "name" = $1, "slug" = $2, "description" = $3, "packaging" = $4,
           "features" = $5, "imageUrl" = $6, "isFeatured" = $7,
           "sortOrder" = $8, "subcategoryId" = $9, "updatedAt" = NOW()
       WHERE "id" = $10
       RETURNING "id", "name", "slug", "description", "packaging", "features",
                 "imageUrl", "isFeatured", "sortOrder", "subcategoryId"`,
      [
        nextName,
        nextSlug,
        nextDesc,
        nextPack,
        nextFeatures,
        nextImg,
        nextFeatured,
        nextSort,
        targetSubId,
        id,
      ]
    );

    return NextResponse.json({ product: res.rows[0] });
  } catch (error) {
    console.error('Product PATCH error:', error);
    return NextResponse.json(
      { error: 'Failed to update product.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await query(`DELETE FROM "Product" WHERE "id" = $1`, [id]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Product DELETE error:', error);
    return NextResponse.json(
      { error: 'Failed to delete product.' },
      { status: 500 }
    );
  }
}
