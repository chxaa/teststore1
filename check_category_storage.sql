-- Check if category-images bucket exists
SELECT * FROM storage.buckets WHERE id = 'category-images';

-- Check current categories and their image URLs
SELECT id, name, slug, image_url FROM categories;
