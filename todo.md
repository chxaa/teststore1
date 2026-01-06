# MyStore.mu - Single-Seller E-Commerce Website Development Plan

## Design Guidelines

### Design References (Primary Inspiration)
- **Amazon.com**: Reliable structure, clear product hierarchy, trust indicators
- **Temu.com**: Modern smooth UI, clean cards, soft shadows
- **eBay.com**: Flexible product variations, detailed product pages
- **Style**: Modern E-Commerce + Premium Business + Clean Minimalism

### Color Palette
- Primary: #1A1A1A (Deep Charcoal - headers, text)
- Secondary: #FFFFFF (White - backgrounds, cards)
- Accent: #2563EB (Professional Blue - CTAs, links)
- Success: #10B981 (Green - success states)
- Warning: #F59E0B (Amber - warnings)
- Error: #EF4444 (Red - errors)
- Border: #E5E7EB (Light Gray - borders, dividers)
- Text Primary: #111827 (Near Black)
- Text Secondary: #6B7280 (Medium Gray)
- Background: #F9FAFB (Off White - page background)

### Typography
- Heading1: Inter font-weight 700 (36px)
- Heading2: Inter font-weight 600 (28px)
- Heading3: Inter font-weight 600 (20px)
- Body/Normal: Inter font-weight 400 (14px)
- Body/Emphasis: Inter font-weight 600 (14px)
- Navigation: Inter font-weight 500 (15px)
- Price: Inter font-weight 700 (24px)

### Key Component Styles
- **Buttons**: Primary (blue bg, white text), Secondary (white bg, blue border), rounded-md, hover: slight darken
- **Cards**: White background, subtle shadow, rounded-lg, border on hover
- **Forms**: Clean inputs with border, focus: blue ring
- **Product Grid**: 2 columns mobile, 3 tablet, 4 desktop, gap-6

### Layout & Spacing
- Hero section: Full width with centered content, 80vh height
- Product grid: Responsive columns with consistent gaps
- Section padding: 64px vertical, 24px horizontal
- Card padding: 16px
- Smooth transitions: 200ms ease

### Images to Generate
1. **hero-banner-shopping.jpg** - Modern e-commerce hero image with shopping theme, clean and professional (Style: photorealistic, bright, inviting)
2. **category-electronics.jpg** - Electronics category banner (Style: photorealistic, tech-focused)
3. **category-fashion.jpg** - Fashion category banner (Style: photorealistic, stylish)
4. **category-home.jpg** - Home & Living category banner (Style: photorealistic, cozy)
5. **trust-badge-secure.png** - Secure payment badge icon (Style: minimalist, professional)
6. **trust-badge-delivery.png** - Fast delivery badge icon (Style: minimalist, professional)

---

## New Features to Implement

### 1. Customer Reviews & Ratings System
- Add `reviews` table with columns: id, product_id, customer_name, customer_email, rating (1-5), review_text, created_at
- Display average rating and review count on product cards
- Show detailed reviews on product detail page
- Allow customers to submit reviews after viewing product

### 2. Admin Hero Image Management
- Add `site_settings` table with columns: id, hero_image_url, hero_title, hero_subtitle, updated_at
- Create admin page to upload/change hero banner image
- Update homepage to load hero image from database

### 3. Customer Order Tracking
- Add "Track Order" page where customers can view their order status
- Input: Order ID (from confirmation email/WhatsApp)
- Display: Order details, status, items, total, estimated delivery

---

## Development Tasks

### Phase 1: Backend Setup ✅
1. **Install Supabase Dependencies** - Install @supabase/supabase-js ✅
2. **Database Schema Creation** - Create all 8 tables with proper RLS policies ✅
3. **Storage Bucket Setup** - Configure product-images bucket with public read access ✅
4. **Supabase Client Configuration** - Create lib/supabase.ts with client initialization ✅

### Phase 2: Core Infrastructure ✅
5. **Authentication Context** - Create AuthContext for admin session management ✅
6. **Admin Guard Component** - Implement ProtectedRoute with UID + URL parameter check ✅
7. **Cart Context** - Create CartContext for global cart state management ✅
8. **API Utilities** - Create database query helpers and error handlers ✅

### Phase 3: Public Pages ✅
9. **Homepage** - Hero section, featured products, categories, trust badges ✅
10. **Product Listing Page** - Grid with filters, search, category sidebar ✅
11. **Product Detail Page** - Image gallery, variations, add to cart ✅
12. **Cart Page** - Cart items list, quantity controls, totals ✅
13. **Checkout Page** - Guest form, payment instructions, WhatsApp redirect ✅

### Phase 4: Admin Panel ✅
14. **Admin Dashboard** - Overview with recent orders, realtime updates ✅
15. **Product Management** - CRUD operations with image upload ✅
16. **Category Management** - Create, edit, delete categories ✅
17. **Order Management** - View orders, update status, order details ✅
18. **Export Functionality** - PDF and Excel export for orders (Pending)

### Phase 5: Polish & Testing ✅
19. **Responsive Design** - Ensure 2-column mobile grid, test all breakpoints ✅
20. **Animations & Transitions** - Add smooth micro-interactions ✅
21. **Error Handling** - User-friendly error messages ✅
22. **Final Testing** - Cross-browser testing, lint check, build verification ✅

### Phase 6: New Features (Current)
23. **Reviews Database Setup** - Create reviews table with RLS policies
24. **Reviews UI Components** - Star rating display, review form, review list
25. **Product Reviews Integration** - Add reviews to product cards and detail page
26. **Site Settings Database** - Create site_settings table for hero image management
27. **Admin Hero Management** - Create admin page to edit hero banner
28. **Homepage Hero Dynamic** - Update homepage to load hero from database
29. **Order Tracking Page** - Create customer-facing order lookup page
30. **Order Tracking Integration** - Add "Track Order" link to navbar and footer