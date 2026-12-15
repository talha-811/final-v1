import { randomUUID } from 'crypto';
import { query } from './db';
import { hashPassword } from './auth';
import { slugify } from './slugify';
import { DEFAULT_SITE_SETTINGS, INITIAL_SERVICES } from './seed-data';

let seedPromise: Promise<void> | null = null;

async function ensureSchemaExists(): Promise<void> {
  const statements = [
    `CREATE TABLE IF NOT EXISTS "AdminUser" (
      "id" TEXT NOT NULL,
      "email" TEXT NOT NULL,
      "name" TEXT NOT NULL DEFAULT 'Administrator',
      "passwordHash" TEXT NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
    )`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "AdminUser_email_key" ON "AdminUser"("email")`,

    `CREATE TABLE IF NOT EXISTS "SiteSetting" (
      "id" TEXT NOT NULL DEFAULT 'default',
      "companyName" TEXT NOT NULL DEFAULT 'Crete Chem',
      "tagline" TEXT NOT NULL DEFAULT 'We Understand Concrete',
      "whatsappNumber" TEXT NOT NULL DEFAULT '+923008548956',
      "whatsappMessage" TEXT NOT NULL DEFAULT 'I want a quotation of your products',
      "address" TEXT NOT NULL DEFAULT 'Plot 14, Industrial Estate, Kot Lakhpat, Lahore, Pakistan',
      "googleMapsUrl" TEXT NOT NULL DEFAULT 'https://www.google.com/maps/search/?api=1&query=Kot+Lakhpat+Industrial+Estate+Lahore+Pakistan',
      "email" TEXT NOT NULL DEFAULT 'info@cretechem.com',
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("id")
    )`,

    `CREATE TABLE IF NOT EXISTS "Service" (
      "id" TEXT NOT NULL,
      "name" TEXT NOT NULL,
      "slug" TEXT NOT NULL,
      "description" TEXT NOT NULL DEFAULT '',
      "icon" TEXT NOT NULL DEFAULT 'layers',
      "sortOrder" INTEGER NOT NULL DEFAULT 0,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
    )`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "Service_slug_key" ON "Service"("slug")`,
    `CREATE INDEX IF NOT EXISTS "Service_sortOrder_idx" ON "Service"("sortOrder")`,

    `CREATE TABLE IF NOT EXISTS "Subcategory" (
      "id" TEXT NOT NULL,
      "name" TEXT NOT NULL,
      "slug" TEXT NOT NULL,
      "description" TEXT NOT NULL DEFAULT '',
      "sortOrder" INTEGER NOT NULL DEFAULT 0,
      "serviceId" TEXT NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Subcategory_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "Subcategory_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "Subcategory_serviceId_slug_key" ON "Subcategory"("serviceId", "slug")`,
    `CREATE INDEX IF NOT EXISTS "Subcategory_serviceId_sortOrder_idx" ON "Subcategory"("serviceId", "sortOrder")`,

    `CREATE TABLE IF NOT EXISTS "Product" (
      "id" TEXT NOT NULL,
      "name" TEXT NOT NULL,
      "slug" TEXT NOT NULL,
      "description" TEXT NOT NULL DEFAULT '',
      "packaging" TEXT NOT NULL DEFAULT '',
      "features" TEXT[] DEFAULT ARRAY[]::TEXT[],
      "imageUrl" TEXT NOT NULL DEFAULT '',
      "isFeatured" BOOLEAN NOT NULL DEFAULT false,
      "sortOrder" INTEGER NOT NULL DEFAULT 0,
      "subcategoryId" TEXT NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Product_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "Product_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "Subcategory"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "Product_subcategoryId_slug_key" ON "Product"("subcategoryId", "slug")`,
    `CREATE INDEX IF NOT EXISTS "Product_subcategoryId_sortOrder_idx" ON "Product"("subcategoryId", "sortOrder")`,
  ];

  for (const sql of statements) {
    await query(sql);
  }
}

async function runSeed(): Promise<void> {
  await ensureSchemaExists();

  // 1. Default site settings
  await query(
    `INSERT INTO "SiteSetting" ("id", "companyName", "tagline", "whatsappNumber", "whatsappMessage", "address", "googleMapsUrl", "email", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
     ON CONFLICT ("id") DO NOTHING`,
    [
      DEFAULT_SITE_SETTINGS.id,
      DEFAULT_SITE_SETTINGS.companyName,
      DEFAULT_SITE_SETTINGS.tagline,
      DEFAULT_SITE_SETTINGS.whatsappNumber,
      DEFAULT_SITE_SETTINGS.whatsappMessage,
      DEFAULT_SITE_SETTINGS.address,
      DEFAULT_SITE_SETTINGS.googleMapsUrl,
      DEFAULT_SITE_SETTINGS.email,
    ]
  );

  // 2. Ensure configured admin account exists
  const email = (process.env.ADMIN_EMAIL || 'admin@gmail.com')
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Tm8@123';
  const existingAdmin = await query<{ id: string }>(
    `SELECT "id" FROM "AdminUser" WHERE "email" = $1 LIMIT 1`,
    [email]
  );
  if (existingAdmin.rowCount === 0) {
    const passwordHash = await hashPassword(password);
    await query(
      `INSERT INTO "AdminUser" ("id", "email", "name", "passwordHash", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       ON CONFLICT ("email") DO NOTHING`,
      [randomUUID(), email, 'Crete Chem Admin', passwordHash]
    );
  }

  // 3. Initial services, subcategories, and products
  const svcCountRes = await query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM "Service"`
  );
  if (Number(svcCountRes.rows[0]?.count || '0') === 0) {
    for (let sIdx = 0; sIdx < INITIAL_SERVICES.length; sIdx++) {
      const svc = INITIAL_SERVICES[sIdx];
      const serviceId = randomUUID();
      await query(
        `INSERT INTO "Service" ("id", "name", "slug", "description", "icon", "sortOrder", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
        [serviceId, svc.name, slugify(svc.name), svc.description, svc.icon, sIdx + 1]
      );

      for (let subIdx = 0; subIdx < svc.subcategories.length; subIdx++) {
        const sub = svc.subcategories[subIdx];
        const subcategoryId = randomUUID();
        await query(
          `INSERT INTO "Subcategory" ("id", "name", "slug", "description", "sortOrder", "serviceId", "createdAt", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
          [
            subcategoryId,
            sub.name,
            slugify(sub.name),
            sub.description,
            subIdx + 1,
            serviceId,
          ]
        );

        for (let pIdx = 0; pIdx < sub.products.length; pIdx++) {
          const prod = sub.products[pIdx];
          await query(
            `INSERT INTO "Product" ("id", "name", "slug", "description", "packaging", "features", "imageUrl", "isFeatured", "sortOrder", "subcategoryId", "createdAt", "updatedAt")
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())`,
            [
              randomUUID(),
              prod.name,
              slugify(prod.name),
              prod.description,
              prod.packaging,
              prod.features,
              prod.imageUrl,
              Boolean(prod.isFeatured),
              pIdx + 1,
              subcategoryId,
            ]
          );
        }
      }
    }
  }
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}
