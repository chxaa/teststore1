-- Fashion Platform Upgrade Migration
-- This migration transforms MyStore.mu into a premium fashion e-commerce platform
-- with gender-separated shopping experiences and comprehensive admin controls

BEGIN;

-- ============================================================================
-- 1. UPDATE PRODUCTS TABLE - Add gender and enhanced fields
-- ============================================================================
ALTER TABLE products
ADD COLUMN IF NOT EXISTS gender VARCHAR(20) DEFAULT 'unisex' CHECK (gender IN ('men', 'women', 'unisex')),
ADD COLUMN IF NOT EXISTS meta_title VARCHAR(255),
ADD COLUMN IF NOT EXISTS meta_description TEXT,
ADD COLUMN IF NOT EXISTS slug VARCHAR(255) UNIQUE,
ADD COLUMN IF NOT EXISTS og_image_url TEXT,
ADD COLUMN IF NOT EXISTS sizes TEXT[], -- Array of sizes: ['S', 'M', 'L', 'XL']
ADD COLUMN IF NOT EXISTS colors TEXT[], -- Array of colors: ['#000000', '#FFFFFF']
ADD COLUMN IF NOT EXISTS is_new BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_trending BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS sale_price NUMERIC(10, 2),
ADD COLUMN IF NOT EXISTS sku VARCHAR(100) UNIQUE;

-- Create index for gender filtering
CREATE INDEX IF NOT EXISTS idx_products_gender ON products(gender);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);

-- ============================================================================
-- 2. UPDATE CATEGORIES TABLE - Add gender, hierarchy, and SEO
-- ============================================================================
ALTER TABLE categories
ADD COLUMN IF NOT EXISTS gender VARCHAR(20) DEFAULT 'unisex' CHECK (gender IN ('men', 'women', 'unisex')),
ADD COLUMN IF NOT EXISTS parent_category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS seo_title VARCHAR(255),
ADD COLUMN IF NOT EXISTS seo_description TEXT,
ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS enabled BOOLEAN DEFAULT true;

-- Create indexes for category filtering
CREATE INDEX IF NOT EXISTS idx_categories_gender ON categories(gender);
CREATE INDEX IF NOT EXISTS idx_categories_parent ON categories(parent_category_id);
CREATE INDEX IF NOT EXISTS idx_categories_enabled ON categories(enabled);

-- ============================================================================
-- 3. GENDER SECTIONS TABLE - Manage Men/Women section settings
-- ============================================================================
CREATE TABLE IF NOT EXISTS gender_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  enabled BOOLEAN DEFAULT true,
  hero_image_url TEXT,
  display_order INTEGER DEFAULT 0,
  headline VARCHAR(255),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Insert default gender sections
INSERT INTO gender_sections (name, slug, enabled, headline, description, display_order)
VALUES 
  ('Men', 'men', true, 'Men''s Fashion', 'Discover the latest trends in men''s fashion', 1),
  ('Women', 'women', true, 'Women''s Fashion', 'Explore our curated collection for women', 2)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- 4. HOMEPAGE SETTINGS TABLE - Manage homepage content
-- ============================================================================
CREATE TABLE IF NOT EXISTS homepage_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL DEFAULT 'Welcome to MyStore.mu',
  subtitle TEXT DEFAULT 'Discover Premium Fashion',
  hero_image_url TEXT,
  men_button_text VARCHAR(100) DEFAULT 'Shop Men',
  women_button_text VARCHAR(100) DEFAULT 'Shop Women',
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Insert default homepage settings
INSERT INTO homepage_settings (title, subtitle, men_button_text, women_button_text)
VALUES ('Welcome to MyStore.mu', 'Discover Premium Fashion', 'Shop Men', 'Shop Women')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 5. NAVIGATION MENUS TABLE - Dynamic menu management
-- ============================================================================
CREATE TABLE IF NOT EXISTS navigation_menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gender VARCHAR(20) CHECK (gender IN ('men', 'women', 'both')),
  name VARCHAR(100) NOT NULL,
  parent_id UUID REFERENCES navigation_menus(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  url VARCHAR(255),
  display_order INTEGER DEFAULT 0,
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_navigation_gender ON navigation_menus(gender);
CREATE INDEX IF NOT EXISTS idx_navigation_parent ON navigation_menus(parent_id);
CREATE INDEX IF NOT EXISTS idx_navigation_enabled ON navigation_menus(enabled);

-- ============================================================================
-- 6. PRODUCT ATTRIBUTES TABLE - Manage product attributes
-- ============================================================================
CREATE TABLE IF NOT EXISTS product_attributes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('size', 'color', 'material', 'style', 'brand')),
  values TEXT[] NOT NULL, -- Array of possible values
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_product_attributes_category ON product_attributes(category_id);

-- ============================================================================
-- 7. PRODUCT FILTERS TABLE - Manage filtering options
-- ============================================================================
CREATE TABLE IF NOT EXISTS product_filters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('checkbox', 'range', 'color', 'size')),
  options JSONB, -- Store filter options as JSON
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  display_order INTEGER DEFAULT 0,
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_product_filters_category ON product_filters(category_id);
CREATE INDEX IF NOT EXISTS idx_product_filters_enabled ON product_filters(enabled);

-- ============================================================================
-- 8. ADMIN ROLES TABLE - Role-based access control
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'staff', 'manager')),
  permissions JSONB DEFAULT '{}', -- Store permissions as JSON
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id)
);

CREATE INDEX IF NOT EXISTS idx_admin_roles_user ON admin_roles(user_id);

-- ============================================================================
-- 9. ACTIVITY LOGS TABLE - Track admin actions
-- ============================================================================
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action VARCHAR(255) NOT NULL,
  details JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at DESC);

-- ============================================================================
-- 10. PROMOTIONAL BANNERS TABLE - Homepage promotional content
-- ============================================================================
CREATE TABLE IF NOT EXISTS promotional_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  subtitle TEXT,
  image_url TEXT,
  link_url VARCHAR(255),
  button_text VARCHAR(100),
  display_order INTEGER DEFAULT 0,
  enabled BOOLEAN DEFAULT true,
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_promotional_banners_enabled ON promotional_banners(enabled);
CREATE INDEX IF NOT EXISTS idx_promotional_banners_dates ON promotional_banners(start_date, end_date);

-- ============================================================================
-- 11. BRANDING SETTINGS TABLE - Site branding configuration
-- ============================================================================
CREATE TABLE IF NOT EXISTS branding_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  logo_url TEXT,
  footer_logo_url TEXT,
  favicon_url TEXT,
  primary_color VARCHAR(7) DEFAULT '#000000',
  secondary_color VARCHAR(7) DEFAULT '#FFFFFF',
  accent_color VARCHAR(7) DEFAULT '#FF0000',
  background_color VARCHAR(7) DEFAULT '#F5F5F5',
  text_color VARCHAR(7) DEFAULT '#333333',
  heading_font VARCHAR(100) DEFAULT 'Inter',
  body_font VARCHAR(100) DEFAULT 'Inter',
  button_style VARCHAR(50) DEFAULT 'rounded' CHECK (button_style IN ('rounded', 'square', 'pill')),
  spacing_preset VARCHAR(50) DEFAULT 'normal' CHECK (spacing_preset IN ('compact', 'normal', 'spacious')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Insert default branding settings
INSERT INTO branding_settings (primary_color, secondary_color, accent_color)
VALUES ('#000000', '#FFFFFF', '#FF0000')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 12. WHATSAPP SETTINGS TABLE - WhatsApp checkout configuration
-- ============================================================================
CREATE TABLE IF NOT EXISTS whatsapp_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number VARCHAR(20) NOT NULL,
  enabled BOOLEAN DEFAULT true,
  message_template TEXT DEFAULT 'Hi! I would like to place an order:\n\n{order_items}\n\nTotal: Rs {total}\n\nDelivery Address: {address}\n\nCustomer: {customer_name}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ============================================================================
-- 13. UPDATE SITE_SETTINGS TABLE - Add SEO and additional fields
-- ============================================================================
ALTER TABLE site_settings
ADD COLUMN IF NOT EXISTS meta_title VARCHAR(255),
ADD COLUMN IF NOT EXISTS meta_description TEXT,
ADD COLUMN IF NOT EXISTS og_image_url TEXT,
ADD COLUMN IF NOT EXISTS robots_txt TEXT,
ADD COLUMN IF NOT EXISTS google_analytics_id VARCHAR(50),
ADD COLUMN IF NOT EXISTS facebook_pixel_id VARCHAR(50);

-- ============================================================================
-- 14. ROW LEVEL SECURITY POLICIES
-- ============================================================================

-- Gender Sections - Public read, admin write
ALTER TABLE gender_sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_public_read_gender_sections" ON gender_sections FOR SELECT USING (true);
CREATE POLICY "allow_admin_all_gender_sections" ON gender_sections FOR ALL USING (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid() AND role = 'admin')
);

-- Homepage Settings - Public read, admin write
ALTER TABLE homepage_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_public_read_homepage_settings" ON homepage_settings FOR SELECT USING (true);
CREATE POLICY "allow_admin_all_homepage_settings" ON homepage_settings FOR ALL USING (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid() AND role = 'admin')
);

-- Navigation Menus - Public read, admin write
ALTER TABLE navigation_menus ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_public_read_navigation_menus" ON navigation_menus FOR SELECT USING (enabled = true);
CREATE POLICY "allow_admin_all_navigation_menus" ON navigation_menus FOR ALL USING (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid() AND role IN ('admin', 'staff'))
);

-- Product Attributes - Public read, admin write
ALTER TABLE product_attributes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_public_read_product_attributes" ON product_attributes FOR SELECT USING (true);
CREATE POLICY "allow_admin_all_product_attributes" ON product_attributes FOR ALL USING (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid() AND role IN ('admin', 'staff'))
);

-- Product Filters - Public read, admin write
ALTER TABLE product_filters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_public_read_product_filters" ON product_filters FOR SELECT USING (enabled = true);
CREATE POLICY "allow_admin_all_product_filters" ON product_filters FOR ALL USING (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid() AND role IN ('admin', 'staff'))
);

-- Admin Roles - Admin only
ALTER TABLE admin_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_admin_read_admin_roles" ON admin_roles FOR SELECT USING (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid() AND role = 'admin')
);
CREATE POLICY "allow_admin_all_admin_roles" ON admin_roles FOR ALL USING (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid() AND role = 'admin')
);

-- Activity Logs - Admin read only
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_admin_read_activity_logs" ON activity_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid() AND role = 'admin')
);
CREATE POLICY "allow_all_insert_activity_logs" ON activity_logs FOR INSERT WITH CHECK (true);

-- Promotional Banners - Public read, admin write
ALTER TABLE promotional_banners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_public_read_promotional_banners" ON promotional_banners FOR SELECT USING (
  enabled = true AND
  (start_date IS NULL OR start_date <= NOW()) AND
  (end_date IS NULL OR end_date >= NOW())
);
CREATE POLICY "allow_admin_all_promotional_banners" ON promotional_banners FOR ALL USING (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid() AND role IN ('admin', 'staff'))
);

-- Branding Settings - Public read, admin write
ALTER TABLE branding_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_public_read_branding_settings" ON branding_settings FOR SELECT USING (true);
CREATE POLICY "allow_admin_all_branding_settings" ON branding_settings FOR ALL USING (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid() AND role = 'admin')
);

-- WhatsApp Settings - Public read (phone only), admin all
ALTER TABLE whatsapp_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_public_read_whatsapp_settings" ON whatsapp_settings FOR SELECT USING (true);
CREATE POLICY "allow_admin_all_whatsapp_settings" ON whatsapp_settings FOR ALL USING (
  EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid() AND role = 'admin')
);

-- ============================================================================
-- 15. FUNCTIONS FOR AUTOMATIC SLUG GENERATION
-- ============================================================================

-- Function to generate slug from title
CREATE OR REPLACE FUNCTION generate_slug(title TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN lower(regexp_replace(regexp_replace(title, '[^a-zA-Z0-9\s-]', '', 'g'), '\s+', '-', 'g'));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Trigger to auto-generate product slug
CREATE OR REPLACE FUNCTION auto_generate_product_slug()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    NEW.slug := generate_slug(NEW.title) || '-' || substring(NEW.id::text, 1, 8);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_auto_generate_product_slug ON products;
CREATE TRIGGER trigger_auto_generate_product_slug
BEFORE INSERT OR UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION auto_generate_product_slug();

-- Trigger to auto-generate category slug
CREATE OR REPLACE FUNCTION auto_generate_category_slug()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    NEW.slug := generate_slug(NEW.name);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_auto_generate_category_slug ON categories;
CREATE TRIGGER trigger_auto_generate_category_slug
BEFORE INSERT OR UPDATE ON categories
FOR EACH ROW
EXECUTE FUNCTION auto_generate_category_slug();

COMMIT;