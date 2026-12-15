import { NextRequest, NextResponse } from 'next/server';
import { query, resolveDatabaseUrl } from '@/lib/db';
import { ensureSeeded } from '@/lib/ensure-seeded';
import {
  verifyPassword,
  createAdminToken,
  setAdminSessionCookie,
} from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    if (!resolveDatabaseUrl()) {
      return NextResponse.json(
        {
          error:
            'Database not connected yet. Connect Neon / Vercel Postgres (sets DATABASE_URL) in Vercel Project Settings and redeploy.',
        },
        { status: 503 }
      );
    }

    await ensureSeeded();
    const body = await request.json();
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const res = await query<{
      id: string;
      email: string;
      name: string;
      passwordHash: string;
    }>(
      `SELECT "id", "email", "name", "passwordHash" FROM "AdminUser" WHERE "email" = $1 LIMIT 1`,
      [email]
    );
    const admin = res.rows[0];
    if (!admin) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, admin.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const token = await createAdminToken({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
    });
    await setAdminSessionCookie(token);

    return NextResponse.json({
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Unable to sign in. Please verify DATABASE_URL and try again.' },
      { status: 500 }
    );
  }
}
