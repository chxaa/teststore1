-- Fix 1: Ensure category-images bucket exists and is properly configured
INSERT INTO storage.buckets (id, name, public)
VALUES ('category-images', 'category-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Drop and recreate all storage policies for category-images
DROP POLICY IF EXISTS "public_read_category_images" ON storage.objects;
DROP POLICY IF EXISTS "admin_upload_category_images" ON storage.objects;
DROP POLICY IF EXISTS "admin_update_category_images" ON storage.objects;
DROP POLICY IF EXISTS "admin_delete_category_images" ON storage.objects;

CREATE POLICY "public_read_category_images" 
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'category-images');

CREATE POLICY "admin_upload_category_images" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (
  bucket_id = 'category-images' 
  AND auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid
);

CREATE POLICY "admin_update_category_images" 
ON storage.objects FOR UPDATE 
TO authenticated 
USING (
  bucket_id = 'category-images' 
  AND auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid
);

CREATE POLICY "admin_delete_category_images" 
ON storage.objects FOR DELETE 
TO authenticated 
USING (
  bucket_id = 'category-images' 
  AND auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid
);

-- Fix 2: Ensure order creation policies are correct
DROP POLICY IF EXISTS "allow_anonymous_order_creation" ON orders;
DROP POLICY IF EXISTS "public_insert_orders" ON orders;

CREATE POLICY "allow_anonymous_order_creation" ON orders
  FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "allow_anonymous_order_items_creation" ON order_items;
DROP POLICY IF EXISTS "public_insert_order_items" ON order_items;

CREATE POLICY "allow_anonymous_order_items_creation" ON order_items
  FOR INSERT
  WITH CHECK (true);

-- Ensure admin can still read orders
DROP POLICY IF EXISTS "admin_read_orders" ON orders;
CREATE POLICY "admin_read_orders" ON orders
  FOR SELECT
  USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid);

CREATE POLICY "admin_update_orders" ON orders
  FOR UPDATE
  USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid);

DROP POLICY IF EXISTS "admin_read_order_items" ON order_items;
CREATE POLICY "admin_read_order_items" ON order_items
  FOR SELECT
  USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid);
