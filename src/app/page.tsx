import React from 'react';
import { getCatalogFromDb, resolveDatabaseUrl } from '@/lib/db';
import { ensureSeeded } from '@/lib/ensure-seeded';
import { DEFAULT_SITE_SETTINGS, INITIAL_SERVICES } from '@/lib/seed-data';
import { slugify } from '@/lib/slugify';
import { LandingPageClient } from '@/components/LandingPageClient';
import type { ServiceDTO } from '@/lib/types';

export const dynamic = 'force-dynamic';

function buildFallbackServices(): ServiceDTO[] {
  return INITIAL_SERVICES.map((svc, sIdx) => {
    const svcId = `fallback-svc-${sIdx}`;
    return {
      id: svcId,
      name: svc.name,
      slug: slugify(svc.name),
      description: svc.description,
      icon: svc.icon,
      sortOrder: sIdx + 1,
      subcategories: svc.subcategories.map((sub, subIdx) => {
        const subId = `fallback-sub-${sIdx}-${subIdx}`;
        return {
          id: subId,
          name: sub.name,
          slug: slugify(sub.name),
          description: sub.description,
          sortOrder: subIdx + 1,
          serviceId: svcId,
          products: sub.products.map((p, pIdx) => ({
            id: `fallback-prod-${sIdx}-${subIdx}-${pIdx}`,
            name: p.name,
            slug: slugify(p.name),
            description: p.description,
            packaging: p.packaging,
            features: p.features,
            imageUrl: p.imageUrl,
            isFeatured: Boolean(p.isFeatured),
            sortOrder: pIdx + 1,
            subcategoryId: subId,
          })),
        };
      }),
    };
  });
}

export default async function HomePage() {
  if (!resolveDatabaseUrl()) {
    return (
      <LandingPageClient
        services={buildFallbackServices()}
        settings={DEFAULT_SITE_SETTINGS}
      />
    );
  }

  await ensureSeeded();
  const { services, settings } = await getCatalogFromDb();

  return <LandingPageClient services={services} settings={settings} />;
}
