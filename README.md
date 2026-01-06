# MyStore.mu - Single-Seller E-Commerce Website

A modern, professional e-commerce platform built with React, TypeScript, Shadcn-UI, and Supabase. This is a single-seller online store with guest checkout and admin management capabilities.

## 🚀 Features

### Public Features
- **Modern Homepage** - Hero section, featured products, category showcase, trust badges
- **Product Catalog** - Filterable product grid with search and category filters
- **Product Details** - Image gallery, product variations, quantity selector
- **Shopping Cart** - Real-time cart management with quantity controls
- **Guest Checkout** - No account required, simple checkout flow
- **WhatsApp Integration** - Automatic order notification via WhatsApp
- **Mobile Responsive** - 2-column grid on mobile, fully responsive design

### Admin Features (Protected)
- **Dashboard** - Real-time order statistics and recent orders
- **Product Management** - Full CRUD operations with image upload
- **Category Management** - Create and organize product categories
- **Order Management** - View, update order status, real-time updates
- **Export Orders** - Export orders to Excel format
- **Image Upload** - Direct upload to Supabase Storage

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **UI Components**: Shadcn-UI, Tailwind CSS
- **Backend**: Supabase (Auth, Database, Storage, Realtime)
- **State Management**: React Context API
- **Routing**: React Router v6
- **Forms**: React Hook Form
- **Excel Export**: XLSX

## 📋 Prerequisites

Before you begin, ensure you have:
- Node.js 18+ installed
- pnpm package manager
- A Supabase account and project

## 🔧 Setup Instructions

### 1. Database Setup

**IMPORTANT**: You must set up the database tables before running the application.

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the SQL script located at `/workspace/shadcn-ui/setup_database.sql`

This will create:
- 8 database tables with proper Row Level Security (RLS)
- Storage bucket for product images
- Necessary indexes and policies

### 2. Storage Bucket Setup

The SQL script automatically creates the `product-images` bucket. Verify it exists:
1. Go to Supabase Dashboard → Storage
2. Confirm `product-images` bucket is created
3. Bucket should have public read access enabled

### 3. Admin User Setup

**CRITICAL**: Only ONE admin user exists with a hard-coded UID.

**Admin UID**: `1c825954-3d8d-41e2-b4af-19cdaa838894`

To create the admin user:
1. Go to Supabase Dashboard → Authentication → Users
2. Create a new user with your email and password
3. **IMPORTANT**: You must manually update the user's UID in the database to match the hard-coded admin UID above
4. Or, create a user and update the `ADMIN_UID` constant in `/src/lib/supabase.ts` to match your user's UID

### 4. Environment Configuration

The Supabase configuration is already set in `/src/lib/supabase.ts`:
- Project URL: `https://daszddkpvxbjjsxfxuxw.supabase.co`
- Anon Key: Already configured
- Project REF: `daszddkpvxbjjsxfxuxw`

### 5. Install Dependencies

```bash
cd /workspace/shadcn-ui
pnpm install
```

### 6. Run Development Server

```bash
pnpm run dev
```

The application will be available at `http://localhost:5173`

### 7. Build for Production

```bash
pnpm run build
```

## 🔐 Admin Access

To access the admin panel:

1. **Login**: Sign in with the admin credentials
2. **Access URL**: Add `?admin=true` to any URL
   - Example: `http://localhost:5173/?admin=true`
3. **Requirements**:
   - Must be logged in with Supabase Auth
   - User UID must match the hard-coded admin UID
   - URL must contain `?admin=true` parameter

**Admin Routes**:
- `/admin?admin=true` - Dashboard
- `/admin/products?admin=true` - Product Management
- `/admin/categories?admin=true` - Category Management
- `/admin/orders?admin=true` - Order Management

## 💳 Payment Instructions

The website uses manual payment via JUICE/MCB:

**Payment Details**:
- Payment Method: JUICE
- Bank: MCB
- Account Number: 000452079829

**Checkout Flow**:
1. Customer fills checkout form
2. Order is saved to database
3. Customer is redirected to WhatsApp with pre-filled message
4. Customer sends proof of payment to: **+230 5916 7630**

## 📱 WhatsApp Integration

After checkout, customers are automatically redirected to WhatsApp with:
- Customer details (name, phone, address)
- Complete order summary
- Product list with variations and quantities
- Total amount
- Payment instructions

WhatsApp Number: **+230 5916 7630**

## 🗄️ Database Schema

### Tables Created:
1. **profiles** - Admin user profile (single row)
2. **categories** - Product categories
3. **products** - Product catalog
4. **product_categories** - Many-to-many product-category relationship
5. **product_images** - Product images (stored in Supabase Storage)
6. **product_variations** - Product variations (color, size, etc.)
7. **orders** - Customer orders (guest checkout)
8. **order_items** - Order line items

### Row Level Security (RLS)
- **Public**: Can read products, categories, variations, images
- **Public**: Can insert orders and order items (guest checkout)
- **Admin Only**: Full CRUD on all tables
- **Admin UID**: `1c825954-3d8d-41e2-b4af-19cdaa838894`

## 🎨 Design Features

- **Color Scheme**: Professional blue (#2563EB) with neutral grays
- **Typography**: Inter font family
- **Mobile Grid**: 2 columns on mobile, 3 on tablet, 4 on desktop
- **Animations**: Smooth transitions and hover effects
- **Trust Badges**: Secure payment and fast delivery indicators

## 📦 Key Features Implementation

### Guest Checkout
- No customer accounts or authentication required
- Simple contact form (name optional, phone required)
- Shipping and billing address collection
- Order saved to database with "New" status

### Real-time Order Updates
- Admin dashboard updates automatically when new orders arrive
- Uses Supabase Realtime subscriptions
- No page refresh needed

### Product Variations
- Unlimited variation types (Color, Size, Material, etc.)
- Customers must select all variations before adding to cart
- Variations stored as JSON in order items

### Image Management
- Direct upload to Supabase Storage
- Multiple images per product
- Image ordering/positioning
- Public CDN URLs

## 🚨 Important Notes

1. **No Multi-Vendor**: This is a single-seller platform only
2. **No Customer Accounts**: Guest checkout only, no user registration
3. **Admin Access**: Only one admin user with hard-coded UID
4. **Manual Payment**: No payment gateway integration, manual verification required
5. **Database Setup**: Must run SQL script before first use
6. **RLS Security**: All security enforced at database level via RLS policies

## 🔍 Troubleshooting

### Admin Panel Not Accessible
- Verify you're logged in with the correct admin UID
- Ensure URL contains `?admin=true`
- Check browser console for auth errors

### Images Not Uploading
- Verify storage bucket `product-images` exists
- Check RLS policies on storage.objects table
- Ensure admin user has upload permissions

### Orders Not Appearing
- Check Supabase Realtime is enabled
- Verify RLS policies on orders table
- Check browser console for subscription errors

### Database Errors
- Ensure SQL setup script was run completely
- Verify all tables and policies exist
- Check Supabase logs for detailed errors

## 📞 Support

For issues or questions:
- Check Supabase Dashboard logs
- Review browser console errors
- Verify database schema matches setup script

## 📄 License

This project is built for MyStore.mu. All rights reserved.

---

Built with ❤️ using React, TypeScript, Shadcn-UI, and Supabase