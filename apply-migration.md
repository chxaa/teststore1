# Database Migration Instructions

To apply the fashion platform upgrade migration to your Supabase database:

## Option 1: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard: https://supabase.com/dashboard/project/daszddkpvxbjjsxfxuxw
2. Navigate to the **SQL Editor** section
3. Click **New Query**
4. Copy the entire contents of `/workspace/shadcn-ui/migrations/fashion_platform_upgrade.sql`
5. Paste it into the SQL editor
6. Click **Run** to execute the migration

## Option 2: Using Supabase CLI

If you have Supabase CLI installed:

```bash
supabase db push
```

## What This Migration Does

This migration transforms your e-commerce platform into a premium fashion website with:

### New Tables Created:
- `gender_sections` - Manages Men/Women section settings
- `homepage_settings` - Controls homepage content
- `navigation_menus` - Dynamic menu management
- `product_attributes` - Product attributes (size, color, etc.)
- `product_filters` - Filtering options per category
- `admin_roles` - Role-based access control
- `activity_logs` - Tracks admin actions
- `promotional_banners` - Homepage promotional content
- `branding_settings` - Site branding configuration
- `whatsapp_settings` - WhatsApp checkout settings

### Existing Tables Updated:
- `products` - Added gender, SEO fields, sizes, colors, tags (new, trending, featured)
- `categories` - Added gender, parent-child hierarchy, SEO fields, display order
- `site_settings` - Added SEO and analytics fields

### Security:
- Row Level Security (RLS) policies applied to all new tables
- Public read access for frontend data
- Admin-only write access for management data

## After Migration

1. The system will automatically create default records for:
   - Two gender sections (Men and Women)
   - Default homepage settings
   - Default branding settings

2. You'll need to:
   - Update existing products to assign them to 'men', 'women', or 'unisex'
   - Update existing categories to assign gender
   - Configure your admin role in the `admin_roles` table

## Verify Migration Success

Run these queries to verify:

```sql
-- Check if new tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('gender_sections', 'homepage_settings', 'navigation_menus');

-- Check default data
SELECT * FROM gender_sections;
SELECT * FROM homepage_settings;
```

## Rollback (If Needed)

If you need to rollback this migration, you can drop the new tables:

```sql
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS admin_roles CASCADE;
DROP TABLE IF EXISTS product_filters CASCADE;
DROP TABLE IF EXISTS product_attributes CASCADE;
DROP TABLE IF EXISTS navigation_menus CASCADE;
DROP TABLE IF EXISTS promotional_banners CASCADE;
DROP TABLE IF EXISTS branding_settings CASCADE;
DROP TABLE IF EXISTS whatsapp_settings CASCADE;
DROP TABLE IF EXISTS homepage_settings CASCADE;
DROP TABLE IF EXISTS gender_sections CASCADE;
```

Note: This will only remove new tables. Existing tables (products, categories) will keep their new columns.