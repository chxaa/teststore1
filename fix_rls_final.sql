-- Final fix for RLS policies - simplest approach
BEGIN;

-- Completely disable RLS on both tables temporarily
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;

-- Drop all policies
DO $$ 
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN 
        SELECT policyname, tablename 
        FROM pg_policies 
        WHERE schemaname = 'public' 
        AND tablename IN ('orders', 'order_items')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I', pol.policyname, pol.tablename);
    END LOOP;
END $$;

-- Re-enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Create the simplest possible policies
-- For orders: anyone can insert, only admin can read/update/delete
CREATE POLICY "orders_insert_policy" ON orders
    FOR INSERT 
    WITH CHECK (true);

CREATE POLICY "orders_select_policy" ON orders
    FOR SELECT 
    USING (
        auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid
    );

CREATE POLICY "orders_update_policy" ON orders
    FOR UPDATE 
    USING (
        auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid
    );

CREATE POLICY "orders_delete_policy" ON orders
    FOR DELETE 
    USING (
        auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid
    );

-- For order_items: anyone can insert, only admin can read
CREATE POLICY "order_items_insert_policy" ON order_items
    FOR INSERT 
    WITH CHECK (true);

CREATE POLICY "order_items_select_policy" ON order_items
    FOR SELECT 
    USING (
        auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid
    );

-- Grant explicit permissions to anon and authenticated roles
GRANT INSERT ON orders TO anon, authenticated;
GRANT INSERT ON order_items TO anon, authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

COMMIT;

-- Verify policies
SELECT 
    schemaname,
    tablename, 
    policyname, 
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename IN ('orders', 'order_items')
ORDER BY tablename, cmd;
