-- Storage bucket setup for product images
-- Run this in Supabase SQL Editor

-- Create storage bucket for product images
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Setup Row Level Security (RLS) for storage
-- Allow public to read images
CREATE POLICY "public_read_product_images_storage" 
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'product-images');

-- Allow authenticated admin to upload images
CREATE POLICY "admin_upload_product_images" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (
  bucket_id = 'product-images' 
  AND auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid
);

-- Allow authenticated admin to update images
CREATE POLICY "admin_update_product_images" 
ON storage.objects FOR UPDATE 
TO authenticated 
USING (
  bucket_id = 'product-images' 
  AND auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid
);

-- Allow authenticated admin to delete images
CREATE POLICY "admin_delete_product_images" 
ON storage.objects FOR DELETE 
TO authenticated 
USING (
  bucket_id = 'product-images' 
  AND auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid
);
