import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase, Order, Product } from '@/lib/supabase';
import { toast } from 'sonner';
import {
  Package,
  ShoppingCart,
  Users,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Plus,
  ArrowRight,
} from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { format } from 'date-fns';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalSales: 0,
    todayOrders: 0,
    weekOrders: 0,
    monthOrders: 0,
    totalProducts: 0,
    menProducts: 0,
    womenProducts: 0,
    lowStockCount: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Get total sales with null check
      const { data: ordersData } = await supabase
        .from('orders')
        .select('total_amount');
      
      const totalSales = ordersData?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;

      // Get orders by time period
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);

      const { data: todayOrdersData } = await supabase
        .from('orders')
        .select('id')
        .gte('created_at', today.toISOString());

      const { data: weekOrdersData } = await supabase
        .from('orders')
        .select('id')
        .gte('created_at', weekAgo.toISOString());

      const { data: monthOrdersData } = await supabase
        .from('orders')
        .select('id')
        .gte('created_at', monthAgo.toISOString());

      // Get product counts
      const { data: allProducts } = await supabase
        .from('products')
        .select('id, gender, stock');

      const totalProducts = allProducts?.length || 0;
      const menProducts = allProducts?.filter(p => p.gender === 'men').length || 0;
      const womenProducts = allProducts?.filter(p => p.gender === 'women').length || 0;
      const lowStockCount = allProducts?.filter(p => (p.stock || 0) < 10).length || 0;

      // Get recent orders
      const { data: recentOrdersData } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      // Get low stock products
      const { data: lowStockData } = await supabase
        .from('products')
        .select('*')
        .lt('stock', 10)
        .eq('is_active', true)
        .order('stock', { ascending: true })
        .limit(5);

      setStats({
        totalSales,
        todayOrders: todayOrdersData?.length || 0,
        weekOrders: weekOrdersData?.length || 0,
        monthOrders: monthOrdersData?.length || 0,
        totalProducts,
        menProducts,
        womenProducts,
        lowStockCount,
      });

      setRecentOrders(recentOrdersData || []);
      setLowStockProducts(lowStockData || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back! Here's your store overview.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/products">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Sales */}
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              <DollarSign className="h-5 w-5 opacity-75" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">Rs {(stats.totalSales || 0).toLocaleString()}</div>
              <p className="text-xs opacity-75 mt-1">All time revenue</p>
            </CardContent>
          </Card>

          {/* Orders Today */}
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Orders Today</CardTitle>
              <ShoppingCart className="h-5 w-5 opacity-75" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.todayOrders}</div>
              <p className="text-xs opacity-75 mt-1">
                {stats.weekOrders} this week • {stats.monthOrders} this month
              </p>
            </CardContent>
          </Card>

          {/* Total Products */}
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-5 w-5 opacity-75" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalProducts}</div>
              <p className="text-xs opacity-75 mt-1">
                {stats.menProducts} Men • {stats.womenProducts} Women
              </p>
            </CardContent>
          </Card>

          {/* Low Stock Alert */}
          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
              <AlertTriangle className="h-5 w-5 opacity-75" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.lowStockCount}</div>
              <p className="text-xs opacity-75 mt-1">Products need restocking</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Orders</CardTitle>
              <Link to="/admin/orders">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {recentOrders.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No orders yet</p>
              ) : (
                <div className="space-y-4">
                  {recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{order.customer_name || 'Unknown Customer'}</p>
                        <p className="text-sm text-gray-500">
                          {order.created_at ? format(new Date(order.created_at), 'MMM dd, yyyy') : 'N/A'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          Rs {(order.total_amount || 0).toLocaleString()}
                        </p>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            order.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : order.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {order.status || 'pending'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Low Stock Products */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Low Stock Alert</CardTitle>
              <Link to="/admin/products">
                <Button variant="ghost" size="sm">
                  Manage Stock
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {lowStockProducts.length === 0 ? (
                <p className="text-gray-500 text-center py-8">All products well stocked!</p>
              ) : (
                <div className="space-y-4">
                  {lowStockProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-200"
                    >
                      <div className="flex items-center space-x-3">
                        <AlertTriangle className="h-5 w-5 text-orange-600" />
                        <div>
                          <p className="font-medium text-gray-900">{product.title || 'Untitled Product'}</p>
                          <p className="text-sm text-gray-500 capitalize">{product.gender || 'unisex'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-orange-600">
                          {product.stock || 0} left
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link to="/admin/products">
                <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center space-y-2">
                  <Package className="h-6 w-6" />
                  <span>Manage Products</span>
                </Button>
              </Link>
              <Link to="/admin/categories">
                <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center space-y-2">
                  <TrendingUp className="h-6 w-6" />
                  <span>Categories</span>
                </Button>
              </Link>
              <Link to="/admin/orders">
                <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center space-y-2">
                  <ShoppingCart className="h-6 w-6" />
                  <span>View Orders</span>
                </Button>
              </Link>
              <Link to="/admin/customers">
                <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center space-y-2">
                  <Users className="h-6 w-6" />
                  <span>Customers</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}