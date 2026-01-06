-- Add image_url column to categories table
ALTER TABLE categories ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Create storage bucket for category images if not exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('category-images', 'category-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for category images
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
