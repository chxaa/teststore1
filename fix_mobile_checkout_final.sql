-- Complete fix for mobile checkout - ensure anonymous users can place orders
BEGIN;

-- Disable RLS temporarily to clean up
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies
DROP POLICY IF EXISTS "public_insert_orders" ON orders;
DROP POLICY IF EXISTS "allow_anonymous_order_creation" ON orders;
DROP POLICY IF EXISTS "admin_manage_orders" ON orders;
DROP POLICY IF EXISTS "admin_read_update_orders" ON orders;
DROP POLICY IF EXISTS "admin_read_orders" ON orders;
DROP POLICY IF EXISTS "admin_update_orders" ON orders;
DROP POLICY IF EXISTS "admin_delete_orders" ON orders;
DROP POLICY IF EXISTS "allow_insert_own_orders" ON orders;

DROP POLICY IF EXISTS "public_insert_order_items" ON order_items;
DROP POLICY IF EXISTS "allow_anonymous_order_items_creation" ON order_items;
DROP POLICY IF EXISTS "admin_manage_order_items" ON order_items;
DROP POLICY IF EXISTS "admin_read_order_items" ON order_items;
DROP POLICY IF EXISTS "allow_insert_own_order_items" ON order_items;

-- Re-enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Create simple, permissive policies for orders
CREATE POLICY "anyone_can_insert_orders" ON orders
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "admin_can_select_orders" ON orders
  FOR SELECT
  TO authenticated
  USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid);

CREATE POLICY "admin_can_update_orders" ON orders
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid);

CREATE POLICY "admin_can_delete_orders" ON orders
  FOR DELETE
  TO authenticated
  USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid);

-- Create simple, permissive policies for order_items
CREATE POLICY "anyone_can_insert_order_items" ON order_items
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "admin_can_select_order_items" ON order_items
  FOR SELECT
  TO authenticated
  USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid);

COMMIT;
