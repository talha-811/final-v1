import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession, hashPassword, verifyPassword } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ admin: session });
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const currentPassword =
      typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword =
      typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!currentPassword || newPassword.length < 6) {
      return NextResponse.json(
        {
          error:
            'Current password is required and new password must be at least 6 characters.',
        },
        { status: 400 }
      );
    }

    const res = await query<{ id: string; passwordHash: string }>(
      `SELECT "id", "passwordHash" FROM "AdminUser" WHERE "id" = $1 LIMIT 1`,
      [session.sub]
    );
    const admin = res.rows[0];
    if (!admin) {
      return NextResponse.json(
        { error: 'Admin account not found.' },
        { status: 404 }
      );
    }

    const valid = await verifyPassword(currentPassword, admin.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: 'Current password is incorrect.' },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(newPassword);
    await query(
      `UPDATE "AdminUser" SET "passwordHash" = $1, "updatedAt" = NOW() WHERE "id" = $2`,
      [passwordHash, admin.id]
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Password update error:', error);
    return NextResponse.json(
      { error: 'Failed to update password.' },
      { status: 500 }
    );
  }
}
