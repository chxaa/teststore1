import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Admin user ID - replace with your actual admin user ID from Supabase
export const ADMIN_UID = import.meta.env.VITE_ADMIN_UID || '';

// Re-export all types from types.ts
export type {
  Product,
  Category,
  GenderSection,
  HomepageSettings,
  NavigationMenu,
  ProductAttribute,
  ProductFilter,
  AdminRole,
  ActivityLog,
  PromotionalBanner,
  BrandingSettings,
  WhatsAppSettings,
  Order,
  OrderItem,
  Review,
  SiteSettings,
  ProductFilters,
  ProductSort,
} from './types';