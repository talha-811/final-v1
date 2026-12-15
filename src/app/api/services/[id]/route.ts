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
      icon: string;
      sortOrder: number;
    }>(
      `SELECT "id", "name", "slug", "description", "icon", "sortOrder"
       FROM "Service" WHERE "id" = $1 LIMIT 1`,
      [id]
    );
    const existing = existingRes.rows[0];
    if (!existing) {
      return NextResponse.json({ error: 'Service not found.' }, { status: 404 });
    }

    const body = await request.json();
    const nextName =
      typeof body.name === 'string' && body.name.trim()
        ? body.name.trim()
        : existing.name;
    let nextSlug = existing.slug;

    if (nextName !== existing.name) {
      const baseSlug = slugify(nextName);
      let slug = baseSlug;
      let suffix = 2;
      while (
        (
          await query(
            `SELECT 1 FROM "Service" WHERE "slug" = $1 AND "id" <> $2 LIMIT 1`,
            [slug, id]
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
    const nextIcon =
      typeof body.icon === 'string' && body.icon.trim()
        ? body.icon.trim()
        : existing.icon;
    const nextSort =
      typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
        ? body.sortOrder
        : existing.sortOrder;

    const res = await query(
      `UPDATE "Service"
       SET "name" = $1, "slug" = $2, "description" = $3, "icon" = $4, "sortOrder" = $5, "updatedAt" = NOW()
       WHERE "id" = $6
       RETURNING "id", "name", "slug", "description", "icon", "sortOrder"`,
      [nextName, nextSlug, nextDesc, nextIcon, nextSort, id]
    );

    return NextResponse.json({ service: res.rows[0] });
  } catch (error) {
    console.error('Service PATCH error:', error);
    return NextResponse.json(
      { error: 'Failed to update service.' },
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
    await query(`DELETE FROM "Service" WHERE "id" = $1`, [id]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Service DELETE error:', error);
    return NextResponse.json(
      { error: 'Failed to delete service.' },
      { status: 500 }
    );
  }
}
