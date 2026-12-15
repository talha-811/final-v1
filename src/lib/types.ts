export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  packaging: string;
  features: string[];
  imageUrl: string;
  isFeatured: boolean;
  sortOrder: number;
  subcategoryId: string;
}

export interface SubcategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  serviceId: string;
  products: ProductDTO[];
}

export interface ServiceDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  sortOrder: number;
  subcategories: SubcategoryDTO[];
}

export interface SiteSettingDTO {
  id: string;
  companyName: string;
  tagline: string;
  whatsappNumber: string;
  whatsappMessage: string;
  address: string;
  googleMapsUrl: string;
  email: string;
}
