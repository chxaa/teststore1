-- Complete removal of admin_roles table and all dependencies
-- This will eliminate the infinite recursion error permanently

BEGIN;

-- Step 1: Drop all existing policies that might reference admin_roles
DROP POLICY IF EXISTS "Admin can manage homepage settings" ON homepage_settings;
DROP POLICY IF EXISTS "Public can view homepage settings" ON homepage_settings;
DROP POLICY IF EXISTS "Admin can manage gender sections" ON gender_sections;
DROP POLICY IF EXISTS "Public can view gender sections" ON gender_sections;
DROP POLICY IF EXISTS "Admin can manage categories" ON categories;
DROP POLICY IF EXISTS "Public can view categories" ON categories;
DROP POLICY IF EXISTS "Admin can manage products" ON products;
DROP POLICY IF EXISTS "Public can view products" ON products;
DROP POLICY IF EXISTS "Public can view active products" ON products;
DROP POLICY IF EXISTS "Admin can manage navigation" ON navigation_menus;
DROP POLICY IF EXISTS "Public can view navigation" ON navigation_menus;
DROP POLICY IF EXISTS "Public can view enabled navigation" ON navigation_menus;
DROP POLICY IF EXISTS "Admin can manage orders" ON orders;
DROP POLICY IF EXISTS "Users can view own orders" ON orders;
DROP POLICY IF EXISTS "Admin can manage filters" ON product_filters;
DROP POLICY IF EXISTS "Public can view filters" ON product_filters;
DROP POLICY IF EXISTS "Admin can manage whatsapp settings" ON whatsapp_settings;
DROP POLICY IF EXISTS "Public can view whatsapp settings" ON whatsapp_settings;
DROP POLICY IF EXISTS "Admin can manage site settings" ON site_settings;
DROP POLICY IF EXISTS "Public can view site settings" ON site_settings;

-- Step 2: Drop the admin_roles table completely (CASCADE removes all dependencies)
DROP TABLE IF EXISTS admin_roles CASCADE;

-- Step 3: Recreate all policies with hardcoded UID only (no admin_roles references)

-- Homepage settings policies
CREATE POLICY "Admin can manage homepage settings"
ON homepage_settings FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view homepage settings"
ON homepage_settings FOR SELECT
USING (true);

-- Gender sections policies
CREATE POLICY "Admin can manage gender sections"
ON gender_sections FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view gender sections"
ON gender_sections FOR SELECT
USING (true);

-- Categories policies
CREATE POLICY "Admin can manage categories"
ON categories FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view categories"
ON categories FOR SELECT
USING (true);

-- Products policies
CREATE POLICY "Admin can manage products"
ON products FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view active products"
ON products FOR SELECT
USING (is_active = true);

-- Navigation menus policies
CREATE POLICY "Admin can manage navigation"
ON navigation_menus FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view enabled navigation"
ON navigation_menus FOR SELECT
USING (enabled = true);

-- Orders policies
CREATE POLICY "Admin can manage orders"
ON orders FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

-- Product filters policies
CREATE POLICY "Admin can manage filters"
ON product_filters FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view filters"
ON product_filters FOR SELECT
USING (true);

-- WhatsApp settings policies
CREATE POLICY "Admin can manage whatsapp settings"
ON whatsapp_settings FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view whatsapp settings"
ON whatsapp_settings FOR SELECT
USING (true);

-- Site settings policies
CREATE POLICY "Admin can manage site settings"
ON site_settings FOR ALL
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894');

CREATE POLICY "Public can view site settings"
ON site_settings FOR SELECT
USING (true);

COMMIT;