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
      sortOrder: number;
      serviceId: string;
    }>(
      `SELECT "id", "name", "slug", "description", "sortOrder", "serviceId"
       FROM "Subcategory" WHERE "id" = $1 LIMIT 1`,
      [id]
    );
    const existing = existingRes.rows[0];
    if (!existing) {
      return NextResponse.json(
        { error: 'Subcategory not found.' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const targetServiceId =
      typeof body.serviceId === 'string' && body.serviceId.trim()
        ? body.serviceId.trim()
        : existing.serviceId;
    const nextName =
      typeof body.name === 'string' && body.name.trim()
        ? body.name.trim()
        : existing.name;
    let nextSlug = existing.slug;

    if (nextName !== existing.name || targetServiceId !== existing.serviceId) {
      const baseSlug = slugify(nextName);
      let slug = baseSlug;
      let suffix = 2;
      while (
        (
          await query(
            `SELECT 1 FROM "Subcategory" WHERE "serviceId" = $1 AND "slug" = $2 AND "id" <> $3 LIMIT 1`,
            [targetServiceId, slug, id]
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
    const nextSort =
      typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
        ? body.sortOrder
        : existing.sortOrder;

    const res = await query(
      `UPDATE "Subcategory"
       SET "name" = $1, "slug" = $2, "description" = $3, "sortOrder" = $4, "serviceId" = $5, "updatedAt" = NOW()
       WHERE "id" = $6
       RETURNING "id", "name", "slug", "description", "sortOrder", "serviceId"`,
      [nextName, nextSlug, nextDesc, nextSort, targetServiceId, id]
    );

    return NextResponse.json({ subcategory: res.rows[0] });
  } catch (error) {
    console.error('Subcategory PATCH error:', error);
    return NextResponse.json(
      { error: 'Failed to update subcategory.' },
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
    await query(`DELETE FROM "Subcategory" WHERE "id" = $1`, [id]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Subcategory DELETE error:', error);
    return NextResponse.json(
      { error: 'Failed to delete subcategory.' },
      { status: 500 }
    );
  }
}
