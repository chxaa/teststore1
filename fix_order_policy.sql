-- Fix RLS policy to allow public order creation
-- The existing policy "public_insert_orders" should work, but let's verify and recreate it

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "public_insert_orders" ON orders;

-- Recreate policy to allow anyone to insert orders
CREATE POLICY "public_insert_orders" ON orders 
FOR INSERT 
WITH CHECK (true);

-- Verify admin can still manage all orders
DROP POLICY IF EXISTS "admin_manage_orders" ON orders;
CREATE POLICY "admin_manage_orders" ON orders 
FOR ALL 
USING (auth.uid() = '1c825954-3d8d-41e2-b4af-19cdaa838894'::uuid);
