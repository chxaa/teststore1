-- Fix RLS Policies to Remove admin_roles Dependency
-- This migration removes infinite recursion errors by using hardcoded admin UID

BEGIN;

-- Fix homepage_settings policies
DROP POLICY IF EXISTS "Admin can manage homepage settings" ON homepage_settings;
DROP POLICY IF EXISTS "Public can view homepage settings" ON homepage_settings;

CREATE POLICY "Admin can manage homepage settings"
ON homepage_settings
FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view homepage settings"
ON homepage_settings
FOR SELECT
USING (true);

-- Fix gender_sections policies
DROP POLICY IF EXISTS "Admin can manage gender sections" ON gender_sections;
DROP POLICY IF EXISTS "Public can view gender sections" ON gender_sections;

CREATE POLICY "Admin can manage gender sections"
ON gender_sections
FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view gender sections"
ON gender_sections
FOR SELECT
USING (true);

-- Fix categories policies
DROP POLICY IF EXISTS "Admin can manage categories" ON categories;
DROP POLICY IF EXISTS "Public can view categories" ON categories;

CREATE POLICY "Admin can manage categories"
ON categories
FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view categories"
ON categories
FOR SELECT
USING (true);

-- Fix products policies
DROP POLICY IF EXISTS "Admin can manage products" ON products;
DROP POLICY IF EXISTS "Public can view products" ON products;
DROP POLICY IF EXISTS "Public can view active products" ON products;

CREATE POLICY "Admin can manage products"
ON products
FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view active products"
ON products
FOR SELECT
USING (is_active = true);

-- Fix navigation_menus policies
DROP POLICY IF EXISTS "Admin can manage navigation" ON navigation_menus;
DROP POLICY IF EXISTS "Public can view navigation" ON navigation_menus;
DROP POLICY IF EXISTS "Public can view enabled navigation" ON navigation_menus;

CREATE POLICY "Admin can manage navigation"
ON navigation_menus
FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view enabled navigation"
ON navigation_menus
FOR SELECT
USING (enabled = true);

-- Fix orders policies
DROP POLICY IF EXISTS "Admin can manage orders" ON orders;
DROP POLICY IF EXISTS "Users can view own orders" ON orders;

CREATE POLICY "Admin can manage orders"
ON orders
FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

-- Fix product_filters policies (if exists)
DROP POLICY IF EXISTS "Admin can manage filters" ON product_filters;
DROP POLICY IF EXISTS "Public can view filters" ON product_filters;

CREATE POLICY "Admin can manage filters"
ON product_filters
FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view filters"
ON product_filters
FOR SELECT
USING (true);

-- Fix whatsapp_settings policies (if exists)
DROP POLICY IF EXISTS "Admin can manage whatsapp settings" ON whatsapp_settings;
DROP POLICY IF EXISTS "Public can view whatsapp settings" ON whatsapp_settings;

CREATE POLICY "Admin can manage whatsapp settings"
ON whatsapp_settings
FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view whatsapp settings"
ON whatsapp_settings
FOR SELECT
USING (true);

-- Fix site_settings policies (if exists)
DROP POLICY IF EXISTS "Admin can manage site settings" ON site_settings;
DROP POLICY IF EXISTS "Public can view site settings" ON site_settings;

CREATE POLICY "Admin can manage site settings"
ON site_settings
FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view site settings"
ON site_settings
FOR SELECT
USING (true);

COMMIT;