// Enhanced TypeScript interfaces for Fashion Platform

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  sale_price?: number;
  category_id: string;
  image_url: string;
  stock: number;
  is_active: boolean;
  gender: 'men' | 'women' | 'unisex';
  meta_title?: string;
  meta_description?: string;
  slug: string;
  og_image_url?: string;
  sizes?: string[];
  colors?: string[];
  is_new: boolean;
  is_trending: boolean;
  is_featured: boolean;
  sku?: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url?: string;
  gender: 'men' | 'women' | 'unisex';
  parent_category_id?: string;
  seo_title?: string;
  seo_description?: string;
  display_order: number;
  enabled: boolean;
  created_at: string;
}

export interface GenderSection {
  id: string;
  name: string;
  slug: string;
  enabled: boolean;
  hero_image_url?: string;
  display_order: number;
  headline?: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface HomepageSettings {
  id: string;
  title: string;
  subtitle: string;
  hero_image_url?: string;
  men_button_text: string;
  women_button_text: string;
  enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface NavigationMenu {
  id: string;
  gender: 'men' | 'women' | 'both';
  name: string;
  parent_id?: string;
  category_id?: string;
  url?: string;
  display_order: number;
  enabled: boolean;
  created_at: string;
  children?: NavigationMenu[];
}

export interface ProductAttribute {
  id: string;
  name: string;
  type: 'size' | 'color' | 'material' | 'style' | 'brand';
  values: string[];
  category_id?: string;
  created_at: string;
}

export interface FilterOptions {
  [key: string]: string | number | boolean | string[];
}

export interface ProductFilter {
  id: string;
  name: string;
  type: 'checkbox' | 'range' | 'color' | 'size';
  options: FilterOptions;
  category_id?: string;
  display_order: number;
  enabled: boolean;
  created_at: string;
}

export interface AdminRole {
  id: string;
  user_id: string;
  role: 'admin' | 'staff' | 'manager';
  permissions: Record<string, boolean>;
  created_at: string;
  updated_at: string;
}

export interface LogDetails {
  [key: string]: string | number | boolean | null | undefined;
}

export interface ActivityLog {
  id: string;
  user_id?: string;
  action: string;
  details?: LogDetails;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export interface PromotionalBanner {
  id: string;
  title: string;
  subtitle?: string;
  image_url?: string;
  link_url?: string;
  button_text?: string;
  display_order: number;
  enabled: boolean;
  start_date?: string;
  end_date?: string;
  created_at: string;
  updated_at: string;
}

export interface BrandingSettings {
  id: string;
  logo_url?: string;
  footer_logo_url?: string;
  favicon_url?: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  background_color: string;
  text_color: string;
  heading_font: string;
  body_font: string;
  button_style: 'rounded' | 'square' | 'pill';
  spacing_preset: 'compact' | 'normal' | 'spacious';
  created_at: string;
  updated_at: string;
}

export interface WhatsAppSettings {
  id: string;
  phone_number: string;
  enabled: boolean;
  message_template: string;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  user_id?: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  total_amount: number;
  status: string;
  contact_name?: string;
  contact_phone?: string;
  total?: number;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
}

export interface Review {
  id: string;
  product_id: string;
  customer_name: string;
  customer_email: string;
  rating: number;
  review_text: string;
  created_at: string;
}

export interface SiteSettings {
  id: string;
  hero_image_url: string;
  hero_title: string;
  hero_subtitle: string;
  meta_title?: string;
  meta_description?: string;
  og_image_url?: string;
  robots_txt?: string;
  google_analytics_id?: string;
  facebook_pixel_id?: string;
  updated_at: string;
}

// Filter and sorting types
export interface ProductFilters {
  gender?: 'men' | 'women' | 'unisex';
  category?: string;
  subcategory?: string;
  sizes?: string[];
  colors?: string[];
  priceRange?: [number, number];
  isNew?: boolean;
  isTrending?: boolean;
  isFeatured?: boolean;
  search?: string;
}

export interface ProductSort {
  field: 'created_at' | 'price' | 'title';
  direction: 'asc' | 'desc';
}