-- Step 1: Check current RLS status
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE tablename IN ('orders', 'order_items')
AND schemaname = 'public';

-- Step 2: Check existing policies
SELECT 
    schemaname,
    tablename, 
    policyname,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename IN ('orders', 'order_items')
AND schemaname = 'public';

-- Step 3: Complete fix - disable RLS and remove all policies
BEGIN;

-- Disable RLS
ALTER TABLE IF EXISTS public.orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.order_items DISABLE ROW LEVEL SECURITY;

-- Drop all policies on orders table
DROP POLICY IF EXISTS "orders_insert_policy" ON public.orders;
DROP POLICY IF EXISTS "orders_select_policy" ON public.orders;
DROP POLICY IF EXISTS "orders_update_policy" ON public.orders;
DROP POLICY IF EXISTS "orders_delete_policy" ON public.orders;
DROP POLICY IF EXISTS "allow_anon_insert_orders" ON public.orders;
DROP POLICY IF EXISTS "allow_insert_orders" ON public.orders;
DROP POLICY IF EXISTS "Enable insert for anon users" ON public.orders;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.orders;

-- Drop all policies on order_items table
DROP POLICY IF EXISTS "order_items_insert_policy" ON public.order_items;
DROP POLICY IF EXISTS "order_items_select_policy" ON public.order_items;
DROP POLICY IF EXISTS "allow_anon_insert_order_items" ON public.order_items;
DROP POLICY IF EXISTS "allow_insert_order_items" ON public.order_items;
DROP POLICY IF EXISTS "Enable insert for anon users" ON public.order_items;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.order_items;

-- Grant all permissions
GRANT ALL ON public.orders TO anon;
GRANT ALL ON public.orders TO authenticated;
GRANT ALL ON public.order_items TO anon;
GRANT ALL ON public.order_items TO authenticated;

-- Grant sequence permissions
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

COMMIT;

-- Step 4: Verify the fix - RLS Status
SELECT 
    'RLS Status After Fix' as check_type,
    tablename,
    CASE WHEN rowsecurity THEN 'enabled' ELSE 'disabled' END as status
FROM pg_tables 
WHERE tablename IN ('orders', 'order_items')
AND schemaname = 'public';

-- Step 5: Verify the fix - Remaining Policies
SELECT 
    'Remaining Policies After Fix' as check_type,
    tablename,
    policyname as policy_name
FROM pg_policies 
WHERE tablename IN ('orders', 'order_items')
AND schemaname = 'public';
