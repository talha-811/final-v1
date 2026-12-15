'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Layers,
  FolderTree,
  Package,
  Settings,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  LogOut,
  X,
  Upload,
  Check,
  Search,
  KeyRound,
} from 'lucide-react';
import { CreteChemLogo } from './CreteChemLogo';
import { SERVICE_ICON_OPTIONS, ServiceIcon } from './ServiceIcon';
import type {
  ProductDTO,
  ServiceDTO,
  SiteSettingDTO,
  SubcategoryDTO,
} from '@/lib/types';

interface AdminDashboardClientProps {
  initialServices: ServiceDTO[];
  initialSettings: SiteSettingDTO;
  adminEmail: string;
}

type AdminTab = 'services' | 'subcategories' | 'products' | 'settings';

const PRESET_IMAGES = [
  { label: 'Waterproofing / Flooring Pail', url: '/images/product-pail.jpg' },
  { label: 'Mortar / Grout / Adhesive Bag', url: '/images/product-bag.jpg' },
  { label: 'Sealant / Epoxy / Anchor Kit', url: '/images/product-sealant.jpg' },
];

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxWidth = 900;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function AdminDashboardClient({
  initialServices,
  initialSettings,
  adminEmail,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [services, setServices] = useState<ServiceDTO[]>(initialServices);
  const [settings, setSettings] = useState<SiteSettingDTO>(initialSettings);

  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  // Filters
  const [subFilterServiceId, setSubFilterServiceId] = useState<string>('all');
  const [prodFilterServiceId, setProdFilterServiceId] = useState<string>('all');
  const [prodFilterSubId, setProdFilterSubId] = useState<string>('all');
  const [prodSearch, setProdSearch] = useState<string>('');

  // Service Modal State
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceDTO | null>(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    description: '',
    icon: 'layers',
    sortOrder: 1,
  });

  // Subcategory Modal State
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<SubcategoryDTO | null>(null);
  const [subForm, setSubForm] = useState({
    serviceId: '',
    name: '',
    description: '',
    sortOrder: 1,
  });

  // Product Modal State
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<ProductDTO | null>(null);
  const [prodForm, setProdForm] = useState({
    serviceId: '',
    subcategoryId: '',
    name: '',
    packaging: '',
    description: '',
    featuresText: '',
    imageUrl: '/images/product-pail.jpg',
    sortOrder: 1,
  });

  // Settings & Password State
  const [settingsForm, setSettingsForm] =
    useState<SiteSettingDTO>(initialSettings);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
  });

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  };

  const refreshCatalog = async () => {
    const res = await fetch('/api/catalog', { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to refresh catalog.');
    const data = await res.json();
    setServices(data.services);
    setSettings(data.settings);
    setSettingsForm(data.settings);
  };

  // Derived flattened lists
  const allSubcategories = useMemo(
    () =>
      services.flatMap((svc) =>
        svc.subcategories.map((sub) => ({
          ...sub,
          serviceName: svc.name,
        }))
      ),
    [services]
  );

  const allProducts = useMemo(
    () =>
      services.flatMap((svc) =>
        svc.subcategories.flatMap((sub) =>
          sub.products.map((prod) => ({
            ...prod,
            subcategoryName: sub.name,
            serviceId: svc.id,
            serviceName: svc.name,
          }))
        )
      ),
    [services]
  );

  const filteredSubcategories = useMemo(
    () =>
      allSubcategories.filter((sub) =>
        subFilterServiceId === 'all' ? true : sub.serviceId === subFilterServiceId
      ),
    [allSubcategories, subFilterServiceId]
  );

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (prodFilterServiceId !== 'all' && p.serviceId !== prodFilterServiceId) {
        return false;
      }
      if (prodFilterSubId !== 'all' && p.subcategoryId !== prodFilterSubId) {
        return false;
      }
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.subcategoryName.toLowerCase().includes(q) &&
        !p.serviceName.toLowerCase().includes(q) &&
        !p.packaging.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allProducts, prodFilterServiceId, prodFilterSubId, prodSearch]);

  const subcategoriesForProdFilter = useMemo(() => {
    if (prodFilterServiceId === 'all') return allSubcategories;
    return allSubcategories.filter((s) => s.serviceId === prodFilterServiceId);
  }, [allSubcategories, prodFilterServiceId]);

  const subcategoriesForProdModal = useMemo(() => {
    return allSubcategories.filter((s) => s.serviceId === prodForm.serviceId);
  }, [allSubcategories, prodForm.serviceId]);

  // =========================================================================
  // Service CRUD
  // =========================================================================

  const openCreateService = () => {
    setEditingService(null);
    setServiceForm({
      name: '',
      description: '',
      icon: 'layers',
      sortOrder: services.length + 1,
    });
    setServiceModalOpen(true);
  };

  const openEditService = (svc: ServiceDTO) => {
    setEditingService(svc);
    setServiceForm({
      name: svc.name,
      description: svc.description,
      icon: svc.icon,
      sortOrder: svc.sortOrder,
    });
    setServiceModalOpen(true);
  };

  const saveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const url = editingService
        ? `/api/services/${editingService.id}`
        : '/api/services';
      const method = editingService ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...serviceForm,
          sortOrder: Number(serviceForm.sortOrder) || 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save service.');
      await refreshCatalog();
      setServiceModalOpen(false);
      showToast(
        'success',
        editingService ? 'Service updated.' : 'New service created.'
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Unable to save service.'
      );
    } finally {
      setBusy(false);
    }
  };

  const deleteService = async (svc: ServiceDTO) => {
    if (
      !window.confirm(
        `Delete "${svc.name}"? This will also delete all subcategories and products inside it.`
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/services/${svc.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete service.');
      await refreshCatalog();
      showToast('success', `Deleted "${svc.name}".`);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Unable to delete service.'
      );
    } finally {
      setBusy(false);
    }
  };

  // =========================================================================
  // Subcategory CRUD
  // =========================================================================

  const openCreateSub = () => {
    const defaultServiceId =
      subFilterServiceId !== 'all'
        ? subFilterServiceId
        : services[0]?.id || '';
    const countInSvc = allSubcategories.filter(
      (s) => s.serviceId === defaultServiceId
    ).length;
    setEditingSub(null);
    setSubForm({
      serviceId: defaultServiceId,
      name: '',
      description: '',
      sortOrder: countInSvc + 1,
    });
    setSubModalOpen(true);
  };

  const openEditSub = (sub: SubcategoryDTO) => {
    setEditingSub(sub);
    setSubForm({
      serviceId: sub.serviceId,
      name: sub.name,
      description: sub.description,
      sortOrder: sub.sortOrder,
    });
    setSubModalOpen(true);
  };

  const saveSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const url = editingSub
        ? `/api/subcategories/${editingSub.id}`
        : '/api/subcategories';
      const method = editingSub ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...subForm,
          sortOrder: Number(subForm.sortOrder) || 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save subcategory.');
      await refreshCatalog();
      setSubModalOpen(false);
      showToast(
        'success',
        editingSub ? 'Subcategory updated.' : 'New subcategory created.'
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Unable to save subcategory.'
      );
    } finally {
      setBusy(false);
    }
  };

  const deleteSubcategory = async (sub: SubcategoryDTO) => {
    if (
      !window.confirm(
        `Delete subcategory "${sub.name}"? All products under it will also be deleted.`
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/subcategories/${sub.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete subcategory.');
      await refreshCatalog();
      showToast('success', `Deleted "${sub.name}".`);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Unable to delete subcategory.'
      );
    } finally {
      setBusy(false);
    }
  };

  // =========================================================================
  // Product CRUD
  // =========================================================================

  const openCreateProduct = () => {
    const defaultServiceId =
      prodFilterServiceId !== 'all'
        ? prodFilterServiceId
        : services[0]?.id || '';
    const matchingSubs = allSubcategories.filter(
      (s) => s.serviceId === defaultServiceId
    );
    const defaultSubId =
      prodFilterSubId !== 'all' &&
      matchingSubs.some((s) => s.id === prodFilterSubId)
        ? prodFilterSubId
        : matchingSubs[0]?.id || '';

    setEditingProd(null);
    setProdForm({
      serviceId: defaultServiceId,
      subcategoryId: defaultSubId,
      name: '',
      packaging: '25 kg Bag',
      description: '',
      featuresText: '',
      imageUrl: '/images/product-pail.jpg',
      sortOrder: 1,
    });
    setProdModalOpen(true);
  };

  const openEditProduct = (
    prod: ProductDTO & { serviceId: string }
  ) => {
    setEditingProd(prod);
    setProdForm({
      serviceId: prod.serviceId,
      subcategoryId: prod.subcategoryId,
      name: prod.name,
      packaging: prod.packaging,
      description: prod.description,
      featuresText: prod.features.join('\n'),
      imageUrl: prod.imageUrl || '/images/product-pail.jpg',
      sortOrder: prod.sortOrder,
    });
    setProdModalOpen(true);
  };

  const handleImageFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('error', 'Please select a valid image file.');
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setProdForm((prev) => ({ ...prev, imageUrl: dataUrl }));
    } catch {
      showToast('error', 'Failed to process image upload.');
    }
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.subcategoryId) {
      showToast('error', 'Please select a subcategory first.');
      return;
    }
    setBusy(true);
    try {
      const features = prodForm.featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const url = editingProd
        ? `/api/products/${editingProd.id}`
        : '/api/products';
      const method = editingProd ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: prodForm.name,
          subcategoryId: prodForm.subcategoryId,
          packaging: prodForm.packaging,
          description: prodForm.description,
          features,
          imageUrl: prodForm.imageUrl,
          sortOrder: Number(prodForm.sortOrder) || 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product.');
      await refreshCatalog();
      setProdModalOpen(false);
      showToast(
        'success',
        editingProd ? 'Product updated.' : 'New product created.'
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Unable to save product.'
      );
    } finally {
      setBusy(false);
    }
  };

  const deleteProduct = async (prod: ProductDTO) => {
    if (!window.confirm(`Delete product "${prod.name}"?`)) {
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/products/${prod.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete product.');
      await refreshCatalog();
      showToast('success', `Deleted "${prod.name}".`);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Unable to delete product.'
      );
    } finally {
      setBusy(false);
    }
  };

  // =========================================================================
  // Settings & Password
  // =========================================================================

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save settings.');
      setSettings(data.settings);
      setSettingsForm(data.settings);
      showToast('success', 'Site settings updated on the live landing page.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Unable to update settings.'
      );
    } finally {
      setBusy(false);
    }
  };

  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(passwordForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update password.');
      setPasswordForm({ currentPassword: '', newPassword: '' });
      showToast('success', 'Admin password updated successfully.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Unable to update password.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <div className="admin-shell">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <CreteChemLogo variant="dark" compact />

        <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
          Signed in as
          <div style={{ color: '#ffffff', fontWeight: 600, marginTop: '2px' }}>
            {adminEmail}
          </div>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          <button
            id="tab-products"
            type="button"
            className={`admin-nav__btn ${
              activeTab === 'products' ? 'is-active' : ''
            }`}
            onClick={() => setActiveTab('products')}
          >
            <span className="admin-nav__btn-left">
              <Package size={17} />
              Products
            </span>
            <span className="admin-nav__count">{allProducts.length}</span>
          </button>

          <button
            id="tab-services"
            type="button"
            className={`admin-nav__btn ${
              activeTab === 'services' ? 'is-active' : ''
            }`}
            onClick={() => setActiveTab('services')}
          >
            <span className="admin-nav__btn-left">
              <Layers size={17} />
              Services
            </span>
            <span className="admin-nav__count">{services.length}</span>
          </button>

          <button
            id="tab-subcategories"
            type="button"
            className={`admin-nav__btn ${
              activeTab === 'subcategories' ? 'is-active' : ''
            }`}
            onClick={() => setActiveTab('subcategories')}
          >
            <span className="admin-nav__btn-left">
              <FolderTree size={17} />
              Subcategories
            </span>
            <span className="admin-nav__count">{allSubcategories.length}</span>
          </button>

          <button
            id="tab-settings"
            type="button"
            className={`admin-nav__btn ${
              activeTab === 'settings' ? 'is-active' : ''
            }`}
            onClick={() => setActiveTab('settings')}
          >
            <span className="admin-nav__btn-left">
              <Settings size={17} />
              Settings &amp; Maps
            </span>
          </button>
        </nav>

        <div className="admin-sidebar__footer">
          <Link href="/" className="btn btn--outline-dark btn--sm btn--full">
            <ExternalLink size={15} />
            View Live Landing Page
          </Link>
          <button
            id="admin-logout-btn"
            type="button"
            className="btn btn--outline-dark btn--sm btn--full"
            onClick={handleLogout}
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>
              {activeTab === 'products' && 'Manage Products'}
              {activeTab === 'services' && 'Manage Services'}
              {activeTab === 'subcategories' && 'Manage Subcategories'}
              {activeTab === 'settings' && 'Site Settings & Location'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Changes save directly to PostgreSQL and appear immediately on the
              landing page.
            </p>
          </div>

          {activeTab === 'services' && (
            <button
              id="add-service-btn"
              type="button"
              className="btn btn--primary"
              onClick={openCreateService}
            >
              <Plus size={17} />
              Add Service
            </button>
          )}
          {activeTab === 'subcategories' && (
            <button
              id="add-subcategory-btn"
              type="button"
              className="btn btn--primary"
              onClick={openCreateSub}
              disabled={services.length === 0}
            >
              <Plus size={17} />
              Add Subcategory
            </button>
          )}
          {activeTab === 'products' && (
            <button
              id="add-product-btn"
              type="button"
              className="btn btn--primary"
              onClick={openCreateProduct}
              disabled={allSubcategories.length === 0}
            >
              <Plus size={17} />
              Add Product
            </button>
          )}
        </div>

        {/* Summary Stats */}
        <div className="admin-stats-row">
          <div className="admin-stat-card">
            <div className="admin-stat-card__label">Total Services</div>
            <div className="admin-stat-card__value">{services.length}</div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-card__label">Total Subcategories</div>
            <div className="admin-stat-card__value">
              {allSubcategories.length}
            </div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-card__label">Total Products</div>
            <div className="admin-stat-card__value">{allProducts.length}</div>
          </div>
        </div>

        {toast && (
          <div
            className={`alert ${
              toast.type === 'success' ? 'alert--success' : 'alert--error'
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* TAB: SERVICES */}
        {activeTab === 'services' && (
          <section className="admin-panel">
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Service Name</th>
                    <th>Subcategories</th>
                    <th>Products</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((svc) => {
                    const pCount = svc.subcategories.reduce(
                      (acc, s) => acc + s.products.length,
                      0
                    );
                    return (
                      <tr key={svc.id}>
                        <td>{svc.sortOrder}</td>
                        <td>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                            }}
                          >
                            <span
                              style={{
                                width: 32,
                                height: 32,
                                borderRadius: 8,
                                background: '#0b1324',
                                color: '#fbbf24',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              <ServiceIcon name={svc.icon} size={16} />
                            </span>
                            <div>
                              <div style={{ fontWeight: 700 }}>{svc.name}</div>
                              <div
                                style={{
                                  fontSize: '0.8rem',
                                  color: 'var(--text-muted)',
                                  maxWidth: 420,
                                }}
                              >
                                {svc.description || '—'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="tag">
                            {svc.subcategories.length}{' '}
                            {svc.subcategories.length === 1
                              ? 'subcategory'
                              : 'subcategories'}
                          </span>
                        </td>
                        <td>
                          <span className="tag tag--gold">
                            {pCount} {pCount === 1 ? 'product' : 'products'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="btn btn--outline btn--sm"
                              onClick={() => openEditService(svc)}
                            >
                              <Pencil size={14} />
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn--danger btn--sm"
                              disabled={busy}
                              onClick={() => deleteService(svc)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB: SUBCATEGORIES */}
        {activeTab === 'subcategories' && (
          <section className="admin-panel">
            <div className="admin-toolbar">
              <div className="admin-filters">
                <select
                  className="form-select"
                  style={{ width: 240 }}
                  value={subFilterServiceId}
                  onChange={(e) => setSubFilterServiceId(e.target.value)}
                >
                  <option value="all">All Services</option>
                  {services.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.name}
                    </option>
                  ))}
                </select>
              </div>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Showing {filteredSubcategories.length} subcategories
              </span>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Subcategory</th>
                    <th>Parent Service</th>
                    <th>Products</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubcategories.map((sub) => (
                    <tr key={sub.id}>
                      <td>{sub.sortOrder}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{sub.name}</div>
                        <div
                          style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-muted)',
                            maxWidth: 360,
                          }}
                        >
                          {sub.description || '—'}
                        </div>
                      </td>
                      <td>
                        <span className="tag">{sub.serviceName}</span>
                      </td>
                      <td>
                        <span className="tag tag--gold">
                          {sub.products.length}{' '}
                          {sub.products.length === 1 ? 'product' : 'products'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            onClick={() => openEditSub(sub)}
                          >
                            <Pencil size={14} />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            disabled={busy}
                            onClick={() => deleteSubcategory(sub)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB: PRODUCTS */}
        {activeTab === 'products' && (
          <section className="admin-panel">
            <div className="admin-toolbar">
              <div className="admin-filters">
                <div className="search-box" style={{ width: 230, minWidth: 200 }}>
                  <Search size={15} className="search-box__icon" />
                  <input
                    type="text"
                    className="search-box__input"
                    placeholder="Search products..."
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                  />
                </div>
                <select
                  className="form-select"
                  style={{ width: 210 }}
                  value={prodFilterServiceId}
                  onChange={(e) => {
                    setProdFilterServiceId(e.target.value);
                    setProdFilterSubId('all');
                  }}
                >
                  <option value="all">All Services</option>
                  {services.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.name}
                    </option>
                  ))}
                </select>
                <select
                  className="form-select"
                  style={{ width: 220 }}
                  value={prodFilterSubId}
                  onChange={(e) => setProdFilterSubId(e.target.value)}
                >
                  <option value="all">All Subcategories</option>
                  {subcategoriesForProdFilter.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {filteredProducts.length} products
              </span>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Product</th>
                    <th>Service / Subcategory</th>
                    <th>Packaging</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((prod) => (
                    <tr key={prod.id}>
                      <td>
                        {prod.imageUrl ? (
                          <img
                            src={prod.imageUrl}
                            alt={prod.name}
                            className="admin-thumb"
                          />
                        ) : (
                          <div className="admin-thumb" />
                        )}
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{prod.name}</div>
                        <div
                          style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-muted)',
                            maxWidth: 320,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {prod.description || '—'}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                          {prod.serviceName}
                        </div>
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--text-muted)',
                          }}
                        >
                          {prod.subcategoryName}
                        </div>
                      </td>
                      <td>
                        <span
                          className="tag tag--gold"
                          style={{
                            maxWidth: 200,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: 'inline-block',
                          }}
                          title={prod.packaging || ''}
                        >
                          {prod.packaging || '—'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            onClick={() => openEditProduct(prod)}
                          >
                            <Pencil size={14} />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            disabled={busy}
                            onClick={() => deleteProduct(prod)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        style={{
                          textAlign: 'center',
                          padding: '28px',
                          color: 'var(--text-muted)',
                        }}
                      >
                        No products match this filter. Click &ldquo;Add
                        Product&rdquo; to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB: SETTINGS */}
        {activeTab === 'settings' && (
          <div style={{ display: 'grid', gap: '20px' }}>
            <section className="admin-panel">
              <h2 style={{ fontSize: '1.15rem', marginBottom: '16px' }}>
                WhatsApp Quotation &amp; Google Maps Location
              </h2>
              <form onSubmit={saveSettings}>
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">Company Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={settingsForm.companyName}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          companyName: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Tagline</label>
                    <input
                      type="text"
                      className="form-input"
                      value={settingsForm.tagline}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          tagline: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">WhatsApp Phone Number</label>
                    <input
                      type="text"
                      className="form-input"
                      value={settingsForm.whatsappNumber}
                      onChange={(e) =>
                        setSettingsForm((p) => ({
                          ...p,
                          whatsappNumber: e.target.value,
                        }))
                      }
                      placeholder="+923008548956"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Contact Email</label>
                    <input
                      type="email"
                      className="form-input"
                      value={settingsForm.email}
                      onChange={(e) =>
                        setSettingsForm((p) => ({ ...p, email: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Default WhatsApp Quote Message
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={settingsForm.whatsappMessage}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        whatsappMessage: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Business Street Address</label>
                  <input
                    type="text"
                    className="form-input"
                    value={settingsForm.address}
                    onChange={(e) =>
                      setSettingsForm((p) => ({ ...p, address: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Google Maps Directions URL
                  </label>
                  <input
                    type="url"
                    className="form-input"
                    value={settingsForm.googleMapsUrl}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        googleMapsUrl: e.target.value,
                      }))
                    }
                    placeholder="https://maps.google.com/..."
                    required
                  />
                  <span className="form-hint">
                    Paste your Google Maps share link here — every
                    &ldquo;Directions&rdquo; button on the site will open this
                    location.
                  </span>
                </div>

                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={busy}
                >
                  <Check size={16} />
                  {busy ? 'Saving...' : 'Save Settings'}
                </button>
              </form>
            </section>

            <section className="admin-panel">
              <h2 style={{ fontSize: '1.15rem', marginBottom: '16px' }}>
                Change Admin Password
              </h2>
              <form onSubmit={updatePassword}>
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">Current Password</label>
                    <input
                      type="password"
                      className="form-input"
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm((p) => ({
                          ...p,
                          currentPassword: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      New Password (min 6 chars)
                    </label>
                    <input
                      type="password"
                      className="form-input"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm((p) => ({
                          ...p,
                          newPassword: e.target.value,
                        }))
                      }
                      minLength={6}
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn btn--outline"
                  disabled={busy}
                >
                  <KeyRound size={15} />
                  Update Password
                </button>
              </form>
            </section>
          </div>
        )}
      </main>

      {/* SERVICE MODAL */}
      {serviceModalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setServiceModalOpen(false)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <h2 style={{ fontSize: '1.2rem' }}>
                {editingService ? 'Edit Service' : 'Add New Service'}
              </h2>
              <button
                type="button"
                className="modal__close"
                onClick={() => setServiceModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={saveService}>
              <div className="form-group">
                <label className="form-label">Service Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={serviceForm.name}
                  onChange={(e) =>
                    setServiceForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Waterproofing/Roofing"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Short Description</label>
                <textarea
                  className="form-textarea"
                  value={serviceForm.description}
                  onChange={(e) =>
                    setServiceForm((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Brief overview shown in the service header"
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Icon</label>
                  <select
                    className="form-select"
                    value={serviceForm.icon}
                    onChange={(e) =>
                      setServiceForm((p) => ({ ...p, icon: e.target.value }))
                    }
                  >
                    {SERVICE_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Display Order</label>
                  <input
                    type="number"
                    className="form-input"
                    value={serviceForm.sortOrder}
                    onChange={(e) =>
                      setServiceForm((p) => ({
                        ...p,
                        sortOrder: Number(e.target.value),
                      }))
                    }
                    min={0}
                  />
                </div>
              </div>

              <div className="modal__footer">
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => setServiceModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={busy}
                >
                  {busy ? 'Saving...' : editingService ? 'Save Changes' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUBCATEGORY MODAL */}
      {subModalOpen && (
        <div className="modal-backdrop" onClick={() => setSubModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <h2 style={{ fontSize: '1.2rem' }}>
                {editingSub ? 'Edit Subcategory' : 'Add New Subcategory'}
              </h2>
              <button
                type="button"
                className="modal__close"
                onClick={() => setSubModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={saveSubcategory}>
              <div className="form-group">
                <label className="form-label">Parent Service *</label>
                <select
                  className="form-select"
                  value={subForm.serviceId}
                  onChange={(e) =>
                    setSubForm((p) => ({ ...p, serviceId: e.target.value }))
                  }
                  required
                >
                  <option value="">Select a Service</option>
                  {services.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Subcategory Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={subForm.name}
                  onChange={(e) =>
                    setSubForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Waterproofing Mortars"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={subForm.description}
                  onChange={(e) =>
                    setSubForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Optional subtitle displayed next to this category"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Display Order</label>
                <input
                  type="number"
                  className="form-input"
                  value={subForm.sortOrder}
                  onChange={(e) =>
                    setSubForm((p) => ({
                      ...p,
                      sortOrder: Number(e.target.value),
                    }))
                  }
                  min={0}
                />
              </div>

              <div className="modal__footer">
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => setSubModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={busy}
                >
                  {busy
                    ? 'Saving...'
                    : editingSub
                    ? 'Save Changes'
                    : 'Create Subcategory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRODUCT MODAL */}
      {prodModalOpen && (
        <div className="modal-backdrop" onClick={() => setProdModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <h2 style={{ fontSize: '1.2rem' }}>
                {editingProd ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                className="modal__close"
                onClick={() => setProdModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={saveProduct}>
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Service *</label>
                  <select
                    className="form-select"
                    value={prodForm.serviceId}
                    onChange={(e) => {
                      const nextSvcId = e.target.value;
                      const firstSub = allSubcategories.find(
                        (s) => s.serviceId === nextSvcId
                      );
                      setProdForm((p) => ({
                        ...p,
                        serviceId: nextSvcId,
                        subcategoryId: firstSub?.id || '',
                      }));
                    }}
                    required
                  >
                    {services.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Subcategory *</label>
                  <select
                    className="form-select"
                    value={prodForm.subcategoryId}
                    onChange={(e) =>
                      setProdForm((p) => ({
                        ...p,
                        subcategoryId: e.target.value,
                      }))
                    }
                    required
                  >
                    <option value="">Select Subcategory</option>
                    {subcategoriesForProdModal.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={prodForm.name}
                  onChange={(e) =>
                    setProdForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. CreteShield 2K Flex"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Packaging / Available Sizes</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: '58px' }}
                  value={prodForm.packaging}
                  onChange={(e) =>
                    setProdForm((p) => ({ ...p, packaging: e.target.value }))
                  }
                  placeholder="e.g. 25 kg Bag / 20 L Pail (supports multiple lines for different pack sizes)"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Short Description</label>
                <textarea
                  className="form-textarea"
                  value={prodForm.description}
                  onChange={(e) =>
                    setProdForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Describe what the product does and where it is applied..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Key Features / Benefits (one per line)
                </label>
                <textarea
                  className="form-textarea"
                  value={prodForm.featuresText}
                  onChange={(e) =>
                    setProdForm((p) => ({
                      ...p,
                      featuresText: e.target.value,
                    }))
                  }
                  placeholder={
                    'Bridges hairline shrinkage cracks\nSafe for potable water tanks\nEasy brush or roller application'
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label">Product Image</label>
                <div className="image-upload-box">
                  {prodForm.imageUrl ? (
                    <img
                      src={prodForm.imageUrl}
                      alt="Preview"
                      className="image-upload-preview"
                    />
                  ) : (
                    <div className="image-upload-preview" />
                  )}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <label className="btn btn--outline btn--sm" style={{ cursor: 'pointer' }}>
                        <Upload size={14} />
                        Upload Photo
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={handleImageFileUpload}
                        />
                      </label>
                      {PRESET_IMAGES.map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() =>
                            setProdForm((p) => ({ ...p, imageUrl: preset.url }))
                          }
                        >
                          {preset.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Or paste an image URL (https://...)"
                      value={
                        prodForm.imageUrl.startsWith('data:')
                          ? ''
                          : prodForm.imageUrl
                      }
                      onChange={(e) =>
                        setProdForm((p) => ({ ...p, imageUrl: e.target.value }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="modal__footer">
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => setProdModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={busy}
                >
                  {busy
                    ? 'Saving...'
                    : editingProd
                    ? 'Save Changes'
                    : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
