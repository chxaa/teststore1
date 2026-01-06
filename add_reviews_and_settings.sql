-- Create reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  customer_name VARCHAR(255) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create indexes for reviews
CREATE INDEX IF NOT EXISTS reviews_product_idx ON reviews(product_id);
CREATE INDEX IF NOT EXISTS reviews_created_idx ON reviews(created_at DESC);

-- Enable RLS for reviews
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read reviews
CREATE POLICY "allow_read_all_reviews" ON reviews FOR SELECT USING (true);

-- Allow anyone to insert reviews (customers can submit reviews)
CREATE POLICY "allow_insert_reviews" ON reviews FOR INSERT WITH CHECK (true);

-- Create site_settings table for hero image management
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  hero_image_url TEXT,
  hero_title VARCHAR(255) DEFAULT 'Welcome to MyStore.mu',
  hero_subtitle VARCHAR(255) DEFAULT 'Discover quality products at amazing prices',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Insert default settings
INSERT INTO site_settings (hero_title, hero_subtitle) 
VALUES ('Welcome to MyStore.mu', 'Discover quality products at amazing prices')
ON CONFLICT DO NOTHING;

-- Enable RLS for site_settings
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read site settings
CREATE POLICY "allow_read_site_settings" ON site_settings FOR SELECT USING (true);

-- Only allow authenticated users to update site settings (admin only)
CREATE POLICY "allow_update_site_settings" ON site_settings FOR UPDATE 
TO authenticated USING (true) WITH CHECK (true);

COMMIT;
