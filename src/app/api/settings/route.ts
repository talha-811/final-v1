import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ensureSeeded } from '@/lib/ensure-seeded';
import { getAdminSession } from '@/lib/auth';
import { DEFAULT_SITE_SETTINGS } from '@/lib/seed-data';
import type { SiteSettingDTO } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureSeeded();
    const res = await query<SiteSettingDTO>(
      `SELECT "id", "companyName", "tagline", "whatsappNumber",
              "whatsappMessage", "address", "googleMapsUrl", "email"
       FROM "SiteSetting" WHERE "id" = 'default' LIMIT 1`
    );
    return NextResponse.json({
      settings: res.rows[0] ?? DEFAULT_SITE_SETTINGS,
    });
  } catch (error) {
    console.error('Settings GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureSeeded();
    const body = await request.json();

    const currentRes = await query<SiteSettingDTO>(
      `SELECT "id", "companyName", "tagline", "whatsappNumber",
              "whatsappMessage", "address", "googleMapsUrl", "email"
       FROM "SiteSetting" WHERE "id" = 'default' LIMIT 1`
    );
    const current = currentRes.rows[0] ?? DEFAULT_SITE_SETTINGS;

    const next: SiteSettingDTO = {
      id: 'default',
      companyName:
        typeof body.companyName === 'string'
          ? body.companyName.trim()
          : current.companyName,
      tagline:
        typeof body.tagline === 'string'
          ? body.tagline.trim()
          : current.tagline,
      whatsappNumber:
        typeof body.whatsappNumber === 'string'
          ? body.whatsappNumber.trim()
          : current.whatsappNumber,
      whatsappMessage:
        typeof body.whatsappMessage === 'string'
          ? body.whatsappMessage.trim()
          : current.whatsappMessage,
      address:
        typeof body.address === 'string'
          ? body.address.trim()
          : current.address,
      googleMapsUrl:
        typeof body.googleMapsUrl === 'string'
          ? body.googleMapsUrl.trim()
          : current.googleMapsUrl,
      email:
        typeof body.email === 'string' ? body.email.trim() : current.email,
    };

    const res = await query<SiteSettingDTO>(
      `INSERT INTO "SiteSetting" ("id", "companyName", "tagline", "whatsappNumber", "whatsappMessage", "address", "googleMapsUrl", "email", "updatedAt")
       VALUES ('default', $1, $2, $3, $4, $5, $6, $7, NOW())
       ON CONFLICT ("id") DO UPDATE SET
         "companyName" = EXCLUDED."companyName",
         "tagline" = EXCLUDED."tagline",
         "whatsappNumber" = EXCLUDED."whatsappNumber",
         "whatsappMessage" = EXCLUDED."whatsappMessage",
         "address" = EXCLUDED."address",
         "googleMapsUrl" = EXCLUDED."googleMapsUrl",
         "email" = EXCLUDED."email",
         "updatedAt" = NOW()
       RETURNING "id", "companyName", "tagline", "whatsappNumber",
                 "whatsappMessage", "address", "googleMapsUrl", "email"`,
      [
        next.companyName,
        next.tagline,
        next.whatsappNumber,
        next.whatsappMessage,
        next.address,
        next.googleMapsUrl,
        next.email,
      ]
    );

    return NextResponse.json({ settings: res.rows[0] });
  } catch (error) {
    console.error('Settings PATCH error:', error);
    return NextResponse.json(
      { error: 'Failed to update settings.' },
      { status: 500 }
    );
  }
}
