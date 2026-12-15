'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  MessageCircle,
  MapPin,
  Search,
  X,
  CheckCircle2,
  ShieldCheck,
  Award,
  HardHat,
  Clock,
  ArrowDownRight,
  ArrowRight,
  Lock,
  Menu,
  Phone,
  Mail,
  ExternalLink,
  Package,
} from 'lucide-react';
import { CreteChemLogo } from './CreteChemLogo';
import { ServiceIcon } from './ServiceIcon';
import { buildWhatsAppUrl } from '@/lib/slugify';
import type { ServiceDTO, SiteSettingDTO } from '@/lib/types';

interface LandingPageClientProps {
  services: ServiceDTO[];
  settings: SiteSettingDTO;
}

export function LandingPageClient({
  services,
  settings,
}: LandingPageClientProps) {
  const [selectedServiceId, setSelectedServiceId] = useState<string>('all');
  const [selectedSubByService, setSelectedSubByService] = useState<
    Record<string, string>
  >({});
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const generalWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappMessage
  );

  const totalSubcategories = useMemo(
    () => services.reduce((acc, s) => acc + s.subcategories.length, 0),
    [services]
  );

  const totalProducts = useMemo(
    () =>
      services.reduce(
        (acc, s) =>
          acc +
          s.subcategories.reduce((subAcc, sub) => subAcc + sub.products.length, 0),
        0
      ),
    [services]
  );

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return services
      .filter((svc) =>
        selectedServiceId === 'all' ? true : svc.id === selectedServiceId
      )
      .map((svc) => {
        const activeSubId = selectedSubByService[svc.id] || 'all';

        const matchedSubcategories = svc.subcategories
          .filter((sub) => (activeSubId === 'all' ? true : sub.id === activeSubId))
          .map((sub) => {
            if (!q) return sub;
            const subMatches =
              sub.name.toLowerCase().includes(q) ||
              svc.name.toLowerCase().includes(q);
            const matchedProducts = subMatches
              ? sub.products
              : sub.products.filter(
                  (p) =>
                    p.name.toLowerCase().includes(q) ||
                    p.description.toLowerCase().includes(q) ||
                    p.packaging.toLowerCase().includes(q) ||
                    p.features.some((f) => f.toLowerCase().includes(q))
                );
            return { ...sub, products: matchedProducts };
          })
          .filter((sub) => (!q ? true : sub.products.length > 0));

        return {
          ...svc,
          visibleSubcategories: matchedSubcategories,
        };
      })
      .filter((svc) => (!q ? true : svc.visibleSubcategories.length > 0));
  }, [services, selectedServiceId, selectedSubByService, searchQuery]);

  const handleJumpToService = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    setSelectedSubByService((prev) => ({ ...prev, [serviceId]: 'all' }));
    setSearchQuery('');
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top">
      {/* Sticky Navbar */}
      <header className="navbar">
        <div className="container navbar__inner">
          <a href="#top" aria-label="Crete Chem Home">
            <CreteChemLogo variant="light" tagline={settings.tagline} />
          </a>

          <nav className="navbar__links" aria-label="Main navigation">
            <a href="#catalog" className="navbar__link">
              Services &amp; Products
            </a>
            <a href="#about" className="navbar__link">
              Why Crete Chem
            </a>
            <a href="#contact" className="navbar__link">
              Location &amp; Contact
            </a>
          </nav>

          <div className="navbar__actions">
            <a
              id="nav-directions-btn"
              href={settings.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline btn--sm"
            >
              <MapPin size={16} />
              Directions
            </a>
            <a
              id="nav-whatsapp-btn"
              href={generalWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--whatsapp btn--sm"
            >
              <MessageCircle size={16} />
              Get Quote
            </a>
            <Link
              id="nav-admin-link"
              href="/admin"
              className="navbar__admin-link"
              title="Admin Dashboard"
              aria-label="Admin Dashboard"
            >
              <Lock size={16} />
            </Link>
          </div>

          <button
            type="button"
            className="navbar__mobile-toggle"
            aria-label="Toggle Menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <div
          className={`navbar__mobile-drawer ${mobileMenuOpen ? 'is-open' : ''}`}
        >
          <a
            href="#catalog"
            className="navbar__link"
            onClick={() => setMobileMenuOpen(false)}
          >
            Services &amp; Products
          </a>
          <a
            href="#about"
            className="navbar__link"
            onClick={() => setMobileMenuOpen(false)}
          >
            Why Crete Chem
          </a>
          <a
            href="#contact"
            className="navbar__link"
            onClick={() => setMobileMenuOpen(false)}
          >
            Location &amp; Contact
          </a>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '6px' }}>
            <a
              href={settings.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline btn--sm"
            >
              <MapPin size={15} />
              Directions
            </a>
            <a
              href={generalWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--whatsapp btn--sm"
            >
              <MessageCircle size={15} />
              Get Quote
            </a>
            <Link href="/admin" className="btn btn--ghost btn--sm">
              <Lock size={15} />
              Admin
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="hero">
          <div className="container hero__grid">
            <div>
              <div className="hero__eyebrow">
                <ShieldCheck size={16} />
                Construction Chemicals &amp; Concrete Engineering
              </div>

              <h1 className="hero__title">
                Engineered Protection For{' '}
                <span className="hero__title-red">Every</span>{' '}
                <span className="hero__title-gold">Concrete</span> Structure.
              </h1>

              <p className="hero__subtitle">
                From high-build waterproofing membranes and structural repair
                grouts to heavy-duty epoxy flooring and firestop sealants —
                browse our complete technical catalog by service and request an
                instant quotation on WhatsApp.
              </p>

              <div className="hero__cta-row">
                <a
                  id="hero-whatsapp-btn"
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--whatsapp btn--lg"
                >
                  <MessageCircle size={19} />
                  Request Quote on WhatsApp
                </a>
                <a
                  id="hero-directions-btn"
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--outline btn--lg"
                >
                  <MapPin size={18} />
                  Get Directions
                </a>
                <a href="#catalog" className="btn btn--ghost btn--lg">
                  Explore Products
                  <ArrowDownRight size={18} />
                </a>
              </div>

              <div className="hero__trust-row">
                <span className="hero__trust-item">
                  <CheckCircle2 size={16} color="#E31823" />
                  ASTM &amp; EN Tested Formulations
                </span>
                <span className="hero__trust-item">
                  <CheckCircle2 size={16} color="#F09A08" />
                  Fast Project Quotations
                </span>
                <span className="hero__trust-item">
                  <CheckCircle2 size={16} color="#16A34A" />
                  Technical Application Support
                </span>
              </div>
            </div>

            {/* Dark Industrial Product Showcase Card */}
            <div className="hero-showcase">
              <div className="hero-showcase__header">
                <span className="hero-showcase__label">
                  Crete Chem Product Line
                </span>
                <span className="hero-showcase__count">
                  {services.length} Services · {totalProducts} Systems
                </span>
              </div>

              <div className="hero-showcase__gallery">
                <div className="hero-showcase__main-img">
                  <img
                    src="/images/product-pail.jpg"
                    alt="Crete Chem Waterproofing & Flooring Pail"
                  />
                  <span className="hero-showcase__caption">
                    Waterproofing &amp; Flooring
                  </span>
                </div>
                <div className="hero-showcase__side-stack">
                  <div className="hero-showcase__side-img">
                    <img
                      src="/images/product-bag.jpg"
                      alt="Crete Chem Technical Mortars and Tile Adhesives"
                    />
                    <span className="hero-showcase__caption">
                      Grouts &amp; Adhesives
                    </span>
                  </div>
                  <div className="hero-showcase__side-img">
                    <img
                      src="/images/product-sealant.jpg"
                      alt="Crete Chem Chemical Anchors and Joint Sealants"
                    />
                    <span className="hero-showcase__caption">
                      Sealing &amp; Anchoring
                    </span>
                  </div>
                </div>
              </div>

              <div className="hero-showcase__quote-bar">
                <div className="hero-showcase__quote-meta">
                  <span className="hero-showcase__quote-title">
                    Need Bulk Pricing or Technical Specs?
                  </span>
                  <span className="hero-showcase__quote-sub">
                    Direct Sales Desk: {settings.whatsappNumber}
                  </span>
                </div>
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--whatsapp btn--sm"
                >
                  <MessageCircle size={15} />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Dark Navy Stats Strip */}
        <section className="stats-bar" aria-label="Crete Chem Overview Metrics">
          <div className="container stats-bar__grid">
            <div className="stat-item">
              <span className="stat-item__value stat-item__value--red">
                {services.length}
              </span>
              <span className="stat-item__label">
                Core Construction Chemical Services
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-item__value stat-item__value--gold">
                {totalSubcategories}
              </span>
              <span className="stat-item__label">
                Specialized Product Categories
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-item__value stat-item__value--white">
                {totalProducts}+
              </span>
              <span className="stat-item__label">
                Field-Proven Chemical Formulations
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-item__value stat-item__value--green">
                Direct
              </span>
              <span className="stat-item__label">
                WhatsApp Quotation &amp; Technical Desk
              </span>
            </div>
          </div>
        </section>

        {/* Services -> Subcategories -> Products Catalog */}
        <section id="catalog" className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">Product Catalog</div>
                <h2 className="section-title">
                  Chemical Systems by Service &amp; Category
                </h2>
                <p className="section-subtitle">
                  Select a service division or filter by subcategory to view
                  specifications, packaging sizes, and request an instant quote.
                </p>
              </div>

              <div className="search-box">
                <Search size={17} className="search-box__icon" />
                <input
                  id="catalog-search-input"
                  type="text"
                  className="search-box__input"
                  placeholder="Search products, grouts, epoxy..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-box__clear"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* Service Tabs */}
            <div className="service-tabs" role="tablist" aria-label="Services">
              <button
                type="button"
                role="tab"
                aria-selected={selectedServiceId === 'all'}
                className={`service-tab ${
                  selectedServiceId === 'all' ? 'is-active' : ''
                }`}
                onClick={() => setSelectedServiceId('all')}
              >
                All Services
                <span className="service-tab__badge">{totalProducts}</span>
              </button>

              {services.map((svc) => {
                const count = svc.subcategories.reduce(
                  (acc, sub) => acc + sub.products.length,
                  0
                );
                return (
                  <button
                    key={svc.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedServiceId === svc.id}
                    className={`service-tab ${
                      selectedServiceId === svc.id ? 'is-active' : ''
                    }`}
                    onClick={() => setSelectedServiceId(svc.id)}
                  >
                    <ServiceIcon name={svc.icon} size={16} />
                    {svc.name}
                    <span className="service-tab__badge">{count}</span>
                  </button>
                );
              })}
            </div>

            {/* Service Sections */}
            {filteredServices.length === 0 ? (
              <div className="empty-state">
                <h3>No matching products found</h3>
                <p>
                  Try adjusting your search keywords or switch back to all
                  services.
                </p>
                <div style={{ marginTop: '14px' }}>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedServiceId('all');
                      setSelectedSubByService({});
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            ) : (
              filteredServices.map((svc) => {
                const activeSubId = selectedSubByService[svc.id] || 'all';

                return (
                  <div
                    key={svc.id}
                    id={`service-${svc.slug}`}
                    className="service-block"
                  >
                    <div className="service-block__header">
                      <div className="service-block__title-group">
                        <div className="service-block__icon">
                          <ServiceIcon name={svc.icon} size={23} />
                        </div>
                        <div>
                          <h3 className="service-block__title">{svc.name}</h3>
                          {svc.description && (
                            <p className="service-block__desc">
                              {svc.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <a
                        href={buildWhatsAppUrl(
                          settings.whatsappNumber,
                          settings.whatsappMessage,
                          svc.name
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--whatsapp btn--sm"
                      >
                        <MessageCircle size={15} />
                        Quote for {svc.name}
                      </a>
                    </div>

                    {/* Subcategory Filter Pills */}
                    {svc.subcategories.length > 0 && (
                      <div className="subcategory-pills">
                        <button
                          type="button"
                          className={`sub-pill ${
                            activeSubId === 'all' ? 'is-active' : ''
                          }`}
                          onClick={() =>
                            setSelectedSubByService((prev) => ({
                              ...prev,
                              [svc.id]: 'all',
                            }))
                          }
                        >
                          All Categories
                          <span className="sub-pill__count">
                            ({svc.subcategories.length})
                          </span>
                        </button>

                        {svc.subcategories.map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            className={`sub-pill ${
                              activeSubId === sub.id ? 'is-active' : ''
                            }`}
                            onClick={() =>
                              setSelectedSubByService((prev) => ({
                                ...prev,
                                [svc.id]: sub.id,
                              }))
                            }
                          >
                            {sub.name}
                            <span className="sub-pill__count">
                              ({sub.products.length})
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Products grouped under their specific Subcategory */}
                    {svc.visibleSubcategories.length === 0 ? (
                      <div className="empty-state">
                        <h3>No subcategories added yet</h3>
                        <p>
                          Products and subcategories for this service can be
                          managed from the Admin Dashboard.
                        </p>
                      </div>
                    ) : (
                      svc.visibleSubcategories.map((sub) => (
                        <div key={sub.id} className="subcategory-section">
                          <div className="subcategory-section__head">
                            <h4 className="subcategory-section__title">
                              <span className="subcategory-section__bar" />
                              {sub.name}
                            </h4>
                            {sub.description && (
                              <span className="subcategory-section__desc">
                                {sub.description}
                              </span>
                            )}
                          </div>

                          {sub.products.length === 0 ? (
                            <div className="empty-state" style={{ padding: '24px' }}>
                              <p>
                                Products under <strong>{sub.name}</strong> are
                                available upon request.
                              </p>
                            </div>
                          ) : (
                            <div className="products-grid">
                              {sub.products.map((product) => (
                                <article
                                  key={product.id}
                                  className="product-card"
                                >
                                  <Link
                                    href={`/products/${product.id}`}
                                    className="product-card__media"
                                  >
                                    {product.imageUrl ? (
                                      <img
                                        src={product.imageUrl}
                                        alt={product.name}
                                        loading="lazy"
                                      />
                                    ) : (
                                      <div className="product-card__media-fallback">
                                        <Package size={36} />
                                      </div>
                                    )}
                                    <div className="product-card__badges">
                                      <span className="product-card__cat-badge">
                                        {sub.name}
                                      </span>
                                    </div>
                                  </Link>

                                  <div className="product-card__body">
                                    <h5 className="product-card__name">
                                      <Link
                                        href={`/products/${product.id}`}
                                        className="product-card__name-link"
                                      >
                                        {product.name}
                                      </Link>
                                    </h5>

                                    <div className="product-card__desc-wrap">
                                      <p className="product-card__desc">
                                        {product.description ||
                                          'Engineered construction chemical solution by Crete Chem.'}
                                      </p>
                                      <Link
                                        href={`/products/${product.id}`}
                                        className="product-card__read-more"
                                      >
                                        Read more
                                        <ArrowRight size={14} />
                                      </Link>
                                    </div>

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
                                          {product.packaging || 'Standard Pack'}
                                        </span>
                                      </div>
                                    </div>

                                    {product.features.length > 0 && (
                                      <ul className="product-card__features">
                                        {product.features
                                          .slice(0, 3)
                                          .map((feat, idx) => (
                                            <li key={idx}>
                                              <CheckCircle2
                                                size={14}
                                                className="product-card__feature-dot"
                                              />
                                              <span className="product-card__feature-text">
                                                {feat}
                                              </span>
                                            </li>
                                          ))}
                                      </ul>
                                    )}

                                    <div className="product-card__footer">
                                      <a
                                        href={buildWhatsAppUrl(
                                          settings.whatsappNumber,
                                          settings.whatsappMessage,
                                          product.name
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
                          )}
                        </div>
                      ))
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Why Crete Chem & Location / Directions */}
        <section id="about" className="section section--white">
          <div className="container">
            <div className="about-grid">
              <div>
                <div className="section-eyebrow">Why Choose Crete Chem</div>
                <h2 className="section-title">
                  We Don&apos;t Just Serve Concrete.{' '}
                  <span className="hero__title-red">We Understand It.</span>
                </h2>
                <p className="section-subtitle">
                  Crete Chem delivers reliable construction chemical systems
                  engineered for residential, commercial, and heavy civil
                  projects across Pakistan.
                </p>

                <div className="pillars-grid">
                  <div className="pillar-card">
                    <ShieldCheck size={22} className="pillar-card__icon" />
                    <h3 className="pillar-card__title">Tested Reliability</h3>
                    <p className="pillar-card__desc">
                      Formulated for extreme heat, monsoon moisture, and heavy
                      industrial loads.
                    </p>
                  </div>
                  <div className="pillar-card">
                    <HardHat size={22} className="pillar-card__icon" />
                    <h3 className="pillar-card__title">Contractor Guidance</h3>
                    <p className="pillar-card__desc">
                      Direct product selection advice for engineers, applicators,
                      and homeowners.
                    </p>
                  </div>
                  <div className="pillar-card">
                    <Award size={22} className="pillar-card__icon" />
                    <h3 className="pillar-card__title">Complete Systems</h3>
                    <p className="pillar-card__desc">
                      Compatible primers, mortars, membranes, and sealants from
                      one trusted source.
                    </p>
                  </div>
                  <div className="pillar-card">
                    <Clock size={22} className="pillar-card__icon" />
                    <h3 className="pillar-card__title">Fast Dispatch</h3>
                    <p className="pillar-card__desc">
                      Immediate quotation response via WhatsApp and rapid stock
                      availability.
                    </p>
                  </div>
                </div>
              </div>

              {/* Location & Google Maps Card */}
              <div id="contact" className="location-card">
                <span className="location-card__badge">
                  <MapPin size={15} />
                  Visit Our Office &amp; Warehouse
                </span>
                <h3 className="location-card__title">
                  Direct Supply &amp; Technical Desk
                </h3>

                <div className="location-card__info">
                  <div className="location-card__row">
                    <MapPin size={18} />
                    <span>{settings.address}</span>
                  </div>
                  <div className="location-card__row">
                    <Phone size={18} />
                    <span>{settings.whatsappNumber}</span>
                  </div>
                  <div className="location-card__row">
                    <Mail size={18} />
                    <span>{settings.email}</span>
                  </div>
                </div>

                <div className="location-card__actions">
                  <a
                    id="contact-directions-btn"
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--red"
                  >
                    <MapPin size={17} />
                    Open in Google Maps
                    <ExternalLink size={15} />
                  </a>
                  <a
                    id="contact-whatsapp-btn"
                    href={generalWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--whatsapp"
                  >
                    <MessageCircle size={17} />
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            </div>

            {/* Bottom WhatsApp Quote Banner */}
            <div className="quote-banner">
              <div>
                <h2 className="quote-banner__title">
                  Ready to Get a Quotation for Your Project?
                </h2>
                <p className="quote-banner__sub">
                  Message our team directly on WhatsApp ({settings.whatsappNumber}
                  ) for bulk rates, product recommendations, and delivery
                  timelines.
                </p>
              </div>
              <a
                href={generalWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="quote-banner__btn"
              >
                <MessageCircle size={20} />
                Get Quotation on WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer__grid">
            <div>
              <CreteChemLogo variant="dark" tagline={settings.tagline} />
              <p className="footer__desc">
                Specialized construction chemical solutions covering
                waterproofing, structural refurbishment, tile finishing,
                industrial flooring, and joint sealing.
              </p>
            </div>

            <div>
              <h4 className="footer__heading">Services</h4>
              <ul className="footer__list">
                {services.map((svc) => (
                  <li key={svc.id}>
                    <a
                      href="#catalog"
                      onClick={(e) => {
                        e.preventDefault();
                        handleJumpToService(svc.id);
                      }}
                    >
                      {svc.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="footer__heading">Quick Actions</h4>
              <ul className="footer__list">
                <li>
                  <a
                    href={generalWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp Quotes ({settings.whatsappNumber})
                  </a>
                </li>
                <li>
                  <a
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Google Maps Directions
                  </a>
                </li>
                <li>
                  <Link href="/admin">Admin Dashboard</Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer__bottom">
            <span>
              © {new Date().getFullYear()} {settings.companyName}. All rights
              reserved.
            </span>
            <span>{settings.tagline}</span>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={generalWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-wa"
        aria-label="Request Quotation on WhatsApp"
      >
        <MessageCircle size={20} />
        <span>WhatsApp Quote</span>
      </a>
    </div>
  );
}
