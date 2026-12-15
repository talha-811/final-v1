import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Lock,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
} from 'lucide-react';
import {
  getProductDetailFromDb,
  resolveDatabaseUrl,
  type ProductDetailResult,
} from '@/lib/db';
import { ensureSeeded } from '@/lib/ensure-seeded';
import { DEFAULT_SITE_SETTINGS, INITIAL_SERVICES } from '@/lib/seed-data';
import { buildWhatsAppUrl, slugify } from '@/lib/slugify';
import { CreteChemLogo } from '@/components/CreteChemLogo';
import { ServiceIcon } from '@/components/ServiceIcon';

export const dynamic = 'force-dynamic';

function findFallbackProduct(id: string): ProductDetailResult | null {
  for (let sIdx = 0; sIdx < INITIAL_SERVICES.length; sIdx++) {
    const svc = INITIAL_SERVICES[sIdx];
    for (let subIdx = 0; subIdx < svc.subcategories.length; subIdx++) {
      const sub = svc.subcategories[subIdx];
      for (let pIdx = 0; pIdx < sub.products.length; pIdx++) {
        const prodId = `fallback-prod-${sIdx}-${subIdx}-${pIdx}`;
        if (prodId === id) {
          const p = sub.products[pIdx];
          const related: ProductDetailResult['relatedProducts'] = [];
          svc.subcategories.forEach((otherSub, oSubIdx) => {
            otherSub.products.forEach((op, oPIdx) => {
              const opId = `fallback-prod-${sIdx}-${oSubIdx}-${oPIdx}`;
              if (opId !== id && related.length < 3) {
                related.push({
                  id: opId,
                  name: op.name,
                  slug: slugify(op.name),
                  description: op.description,
                  packaging: op.packaging,
                  features: op.features,
                  imageUrl: op.imageUrl,
                  isFeatured: Boolean(op.isFeatured),
                  sortOrder: oPIdx + 1,
                  subcategoryId: `fallback-sub-${sIdx}-${oSubIdx}`,
                  subcategoryName: otherSub.name,
                });
              }
            });
          });

          return {
            product: {
              id: prodId,
              name: p.name,
              slug: slugify(p.name),
              description: p.description,
              packaging: p.packaging,
              features: p.features,
              imageUrl: p.imageUrl,
              isFeatured: Boolean(p.isFeatured),
              sortOrder: pIdx + 1,
              subcategoryId: `fallback-sub-${sIdx}-${subIdx}`,
            },
            subcategory: {
              id: `fallback-sub-${sIdx}-${subIdx}`,
              name: sub.name,
              slug: slugify(sub.name),
              description: sub.description,
            },
            service: {
              id: `fallback-svc-${sIdx}`,
              name: svc.name,
              slug: slugify(svc.name),
              description: svc.description,
              icon: svc.icon,
            },
            relatedProducts: related,
            settings: DEFAULT_SITE_SETTINGS,
          };
        }
      }
    }
  }
  return null;
}

async function loadProduct(id: string): Promise<ProductDetailResult | null> {
  if (!resolveDatabaseUrl()) {
    return findFallbackProduct(id);
  }
  await ensureSeeded();
  return getProductDetailFromDb(id);
}

export async function generateMetadata(context: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await context.params;
  const data = await loadProduct(id);
  if (!data) {
    return {
      title: 'Product Not Found — Crete Chem',
    };
  }
  return {
    title: `${data.product.name} — ${data.subcategory.name} | Crete Chem`,
    description:
      data.product.description.slice(0, 160) ||
      `${data.product.name} under ${data.service.name} — ${data.subcategory.name}.`,
  };
}

export default async function ProductDetailPage(context: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await context.params;
  const data = await loadProduct(id);

  if (!data) {
    notFound();
  }

  const { product, subcategory, service, relatedProducts, settings } = data;
  const generalWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappMessage
  );
  const productWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappMessage,
    product.name
  );

  return (
    <div className="product-detail-page">
      {/* Top Navbar */}
      <header className="navbar">
        <div className="container navbar__inner">
          <Link href="/" aria-label="Crete Chem Home">
            <CreteChemLogo variant="light" tagline={settings.tagline} />
          </Link>

          <nav className="navbar__links" aria-label="Main navigation">
            <Link href="/#catalog" className="navbar__link">
              Services &amp; Products
            </Link>
            <Link href="/#about" className="navbar__link">
              Why Crete Chem
            </Link>
            <Link href="/#contact" className="navbar__link">
              Location &amp; Contact
            </Link>
          </nav>

          <div className="navbar__actions">
            <a
              href={settings.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline btn--sm"
            >
              <MapPin size={16} />
              Directions
            </a>
            <a
              href={generalWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--whatsapp btn--sm"
            >
              <MessageCircle size={16} />
              Get Quote
            </a>
            <Link
              href="/admin"
              className="navbar__admin-link"
              title="Admin Dashboard"
              aria-label="Admin Dashboard"
            >
              <Lock size={16} />
            </Link>
          </div>
        </div>
      </header>

      <main className="product-detail-main">
        <div className="container">
          {/* Back link & Breadcrumb */}
          <div className="product-detail-nav">
            <Link
              id="back-to-catalog-link"
              href="/#catalog"
              className="btn btn--outline btn--sm"
            >
              <ArrowLeft size={15} />
              Back to Products
            </Link>

            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/#catalog">Catalog</Link>
              <ChevronRight size={14} />
              <Link href={`/#service-${service.slug}`}>{service.name}</Link>
              <ChevronRight size={14} />
              <span>{subcategory.name}</span>
            </nav>
          </div>

          {/* Product Detail Showcase */}
          <article className="product-detail-card">
            <div className="product-detail-card__grid">
              {/* Product Visual */}
              <div className="product-detail-media">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} />
                ) : (
                  <div className="product-card__media-fallback">
                    <Package size={52} />
                  </div>
                )}
                <div className="product-card__badges">
                  <span className="product-card__cat-badge">
                    {subcategory.name}
                  </span>
                </div>
              </div>

              {/* Product Specs & Details */}
              <div className="product-detail-info">
                <div className="product-detail-eyebrow">
                  <ServiceIcon name={service.icon} size={16} />
                  <span>{service.name}</span>
                  <span className="product-detail-sep">/</span>
                  <span>{subcategory.name}</span>
                </div>

                <h1 className="product-detail-title">{product.name}</h1>

                {product.description && (
                  <div className="product-detail-section">
                    <h2 className="product-detail-section__label">
                      Product Description
                    </h2>
                    <p className="product-detail-description">
                      {product.description}
                    </p>
                  </div>
                )}

                {product.packaging && (
                  <div className="product-detail-packaging">
                    <div className="product-detail-packaging__head">
                      <Package size={18} />
                      <span>Packaging &amp; Available Sizes</span>
                    </div>
                    <p className="product-detail-packaging__text">
                      {product.packaging}
                    </p>
                  </div>
                )}

                {product.features.length > 0 && (
                  <div className="product-detail-section">
                    <h2 className="product-detail-section__label">
                      Key Features &amp; Benefits
                    </h2>
                    <ul className="product-detail-features">
                      {product.features.map((feat, idx) => (
                        <li key={idx}>
                          <CheckCircle2
                            size={17}
                            className="product-card__feature-dot"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="product-detail-actions">
                  <a
                    id="product-detail-whatsapp-btn"
                    href={productWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--whatsapp btn--lg"
                  >
                    <MessageCircle size={19} />
                    Request Quote on WhatsApp
                  </a>
                  <a
                    id="product-detail-directions-btn"
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--outline btn--lg"
                  >
                    <MapPin size={18} />
                    Get Directions
                  </a>
                </div>

                <div className="product-detail-trust">
                  <ShieldCheck size={16} color="#16A34A" />
                  <span>
                    Direct technical guidance &amp; bulk pricing via WhatsApp (
                    {settings.whatsappNumber})
                  </span>
                </div>
              </div>
            </div>
          </article>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <section className="related-section">
              <div className="related-section__header">
                <div>
                  <div className="section-eyebrow">More in {service.name}</div>
                  <h2 className="related-section__title">Related Products</h2>
                </div>
                <Link href="/#catalog" className="btn btn--outline btn--sm">
                  View Full Catalog
                  <ArrowRight size={15} />
                </Link>
              </div>

              <div className="products-grid">
                {relatedProducts.map((rel) => (
                  <article key={rel.id} className="product-card">
                    <Link
                      href={`/products/${rel.id}`}
                      className="product-card__media"
                    >
                      {rel.imageUrl ? (
                        <img
                          src={rel.imageUrl}
                          alt={rel.name}
                          loading="lazy"
                        />
                      ) : (
                        <div className="product-card__media-fallback">
                          <Package size={36} />
                        </div>
                      )}
                      <div className="product-card__badges">
                        <span className="product-card__cat-badge">
                          {rel.subcategoryName}
                        </span>
                      </div>
                    </Link>

                    <div className="product-card__body">
                      <h3 className="product-card__name">
                        <Link
                          href={`/products/${rel.id}`}
                          className="product-card__name-link"
                        >
                          {rel.name}
                        </Link>
                      </h3>

                      {rel.description && (
                        <div className="product-card__desc-wrap">
                          <p className="product-card__desc">
                            {rel.description}
                          </p>
                          <Link
                            href={`/products/${rel.id}`}
                            className="product-card__read-more"
                          >
                            Read more
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      )}

                      <div className="product-card__packaging">
                        <Package
                          size={15}
                          className="product-card__packaging-icon"
                        />
                        <div className="product-card__packaging-content">
                          <span className="product-card__packaging-label">
                            Packaging / Size
                          </span>
                          <span className="product-card__packaging-value">
                            {rel.packaging || 'Standard Pack'}
                          </span>
                        </div>
                      </div>

                      <div className="product-card__footer">
                        <a
                          href={buildWhatsAppUrl(
                            settings.whatsappNumber,
                            settings.whatsappMessage,
                            rel.name
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn--whatsapp btn--full"
                        >
                          <MessageCircle size={16} />
                          WhatsApp Quote
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer__bottom" style={{ paddingTop: 0 }}>
            <CreteChemLogo variant="dark" compact tagline={settings.tagline} />
            <span>
              © {new Date().getFullYear()} {settings.companyName}.{' '}
              {settings.tagline}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
