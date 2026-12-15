import { Pool, type QueryResult, type QueryResultRow } from 'pg';
import type { ServiceDTO, SiteSettingDTO } from './types';
import { DEFAULT_SITE_SETTINGS } from './seed-data';

const globalForDb = globalThis as unknown as {
  pgPool: Pool | undefined;
};

export function resolveDatabaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.SUPABASE_DB_URL ||
    process.env.NEON_DATABASE_URL ||
    undefined
  );
}

function normalizeConnectionConfig(rawUrl: string): {
  connectionString: string;
  ssl: false | { rejectUnauthorized: false };
} {
  const isLocal =
    rawUrl.includes('localhost') ||
    rawUrl.includes('127.0.0.1') ||
    rawUrl.includes('sslmode=disable');

  try {
    const parsed = new URL(rawUrl);
    // Remove sslmode / pgbouncer / supa params so node-postgres v8 does not
    // override our explicit SSL config with strict verify-full against
    // Supabase's pooler certificate chain.
    parsed.searchParams.delete('sslmode');
    parsed.searchParams.delete('pgbouncer');
    parsed.searchParams.delete('supa');
    return {
      connectionString: parsed.toString(),
      ssl: isLocal ? false : { rejectUnauthorized: false },
    };
  } catch {
    return {
      connectionString: rawUrl,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    };
  }
}

export function getPool(): Pool {
  const rawUrl = resolveDatabaseUrl();
  if (!rawUrl) {
    throw new Error(
      'Database URL is not configured. Connect Supabase in Vercel Storage or set DATABASE_URL / POSTGRES_URL.'
    );
  }

  if (!globalForDb.pgPool) {
    const { connectionString, ssl } = normalizeConnectionConfig(rawUrl);
    globalForDb.pgPool = new Pool({
      connectionString,
      ssl,
      max: 5,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 10000,
    });
  }

  return globalForDb.pgPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  return getPool().query<T>(text, params);
}

export async function getCatalogFromDb(): Promise<{
  services: ServiceDTO[];
  settings: SiteSettingDTO;
}> {
  const [svcRes, subRes, prodRes, setRes] = await Promise.all([
    query<{
      id: string;
      name: string;
      slug: string;
      description: string;
      icon: string;
      sortOrder: number;
    }>(
      `SELECT "id", "name", "slug", "description", "icon", "sortOrder"
       FROM "Service"
       ORDER BY "sortOrder" ASC, "createdAt" ASC`
    ),
    query<{
      id: string;
      name: string;
      slug: string;
      description: string;
      sortOrder: number;
      serviceId: string;
    }>(
      `SELECT "id", "name", "slug", "description", "sortOrder", "serviceId"
       FROM "Subcategory"
       ORDER BY "sortOrder" ASC, "createdAt" ASC`
    ),
    query<{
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
       FROM "Product"
       ORDER BY "sortOrder" ASC, "createdAt" ASC`
    ),
    query<SiteSettingDTO>(
      `SELECT "id", "companyName", "tagline", "whatsappNumber",
              "whatsappMessage", "address", "googleMapsUrl", "email"
       FROM "SiteSetting"
       WHERE "id" = 'default'
       LIMIT 1`
    ),
  ]);

  const prodsBySub = new Map<
    string,
    ServiceDTO['subcategories'][number]['products']
  >();
  for (const p of prodRes.rows) {
    const list = prodsBySub.get(p.subcategoryId) ?? [];
    list.push({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description ?? '',
      packaging: p.packaging ?? '',
      features: Array.isArray(p.features) ? p.features : [],
      imageUrl: p.imageUrl ?? '',
      isFeatured: Boolean(p.isFeatured),
      sortOrder: p.sortOrder ?? 0,
      subcategoryId: p.subcategoryId,
    });
    prodsBySub.set(p.subcategoryId, list);
  }

  const subsBySvc = new Map<string, ServiceDTO['subcategories']>();
  for (const sub of subRes.rows) {
    const list = subsBySvc.get(sub.serviceId) ?? [];
    list.push({
      id: sub.id,
      name: sub.name,
      slug: sub.slug,
      description: sub.description ?? '',
      sortOrder: sub.sortOrder ?? 0,
      serviceId: sub.serviceId,
      products: prodsBySub.get(sub.id) ?? [],
    });
    subsBySvc.set(sub.serviceId, list);
  }

  const services: ServiceDTO[] = svcRes.rows.map((svc) => ({
    id: svc.id,
    name: svc.name,
    slug: svc.slug,
    description: svc.description ?? '',
    icon: svc.icon ?? 'layers',
    sortOrder: svc.sortOrder ?? 0,
    subcategories: subsBySvc.get(svc.id) ?? [],
  }));

  const settings = setRes.rows[0] ?? DEFAULT_SITE_SETTINGS;

  return { services, settings };
}

export interface ProductDetailResult {
  product: ServiceDTO['subcategories'][number]['products'][number];
  subcategory: {
    id: string;
    name: string;
    slug: string;
    description: string;
  };
  service: {
    id: string;
    name: string;
    slug: string;
    description: string;
    icon: string;
  };
  relatedProducts: Array<
    ServiceDTO['subcategories'][number]['products'][number] & {
      subcategoryName: string;
    }
  >;
  settings: SiteSettingDTO;
}

export async function getProductDetailFromDb(
  id: string
): Promise<ProductDetailResult | null> {
  const [prodRes, setRes] = await Promise.all([
    query<{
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
      subName: string;
      subSlug: string;
      subDesc: string;
      serviceId: string;
      svcName: string;
      svcSlug: string;
      svcDesc: string;
      svcIcon: string;
    }>(
      `SELECT p."id", p."name", p."slug", p."description", p."packaging", p."features",
              p."imageUrl", p."isFeatured", p."sortOrder", p."subcategoryId",
              sub."name" AS "subName", sub."slug" AS "subSlug", sub."description" AS "subDesc",
              svc."id" AS "serviceId", svc."name" AS "svcName", svc."slug" AS "svcSlug",
              svc."description" AS "svcDesc", svc."icon" AS "svcIcon"
       FROM "Product" p
       JOIN "Subcategory" sub ON sub."id" = p."subcategoryId"
       JOIN "Service" svc ON svc."id" = sub."serviceId"
       WHERE p."id" = $1
       LIMIT 1`,
      [id]
    ),
    query<SiteSettingDTO>(
      `SELECT "id", "companyName", "tagline", "whatsappNumber",
              "whatsappMessage", "address", "googleMapsUrl", "email"
       FROM "SiteSetting"
       WHERE "id" = 'default'
       LIMIT 1`
    ),
  ]);

  const row = prodRes.rows[0];
  if (!row) return null;

  const relatedRes = await query<{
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
    subcategoryName: string;
  }>(
    `SELECT p."id", p."name", p."slug", p."description", p."packaging", p."features",
            p."imageUrl", p."isFeatured", p."sortOrder", p."subcategoryId",
            sub."name" AS "subcategoryName"
     FROM "Product" p
     JOIN "Subcategory" sub ON sub."id" = p."subcategoryId"
     WHERE sub."serviceId" = $1 AND p."id" <> $2
     ORDER BY (CASE WHEN p."subcategoryId" = $3 THEN 0 ELSE 1 END),
              p."sortOrder" ASC, p."createdAt" ASC
     LIMIT 3`,
    [row.serviceId, row.id, row.subcategoryId]
  );

  return {
    product: {
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description ?? '',
      packaging: row.packaging ?? '',
      features: Array.isArray(row.features) ? row.features : [],
      imageUrl: row.imageUrl ?? '',
      isFeatured: Boolean(row.isFeatured),
      sortOrder: row.sortOrder ?? 0,
      subcategoryId: row.subcategoryId,
    },
    subcategory: {
      id: row.subcategoryId,
      name: row.subName,
      slug: row.subSlug,
      description: row.subDesc ?? '',
    },
    service: {
      id: row.serviceId,
      name: row.svcName,
      slug: row.svcSlug,
      description: row.svcDesc ?? '',
      icon: row.svcIcon ?? 'layers',
    },
    relatedProducts: relatedRes.rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description ?? '',
      packaging: r.packaging ?? '',
      features: Array.isArray(r.features) ? r.features : [],
      imageUrl: r.imageUrl ?? '',
      isFeatured: Boolean(r.isFeatured),
      sortOrder: r.sortOrder ?? 0,
      subcategoryId: r.subcategoryId,
      subcategoryName: r.subcategoryName,
    })),
    settings: setRes.rows[0] ?? DEFAULT_SITE_SETTINGS,
  };
}
