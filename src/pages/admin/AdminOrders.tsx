import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { supabase, Order, OrderItem } from '@/lib/supabase';
import { toast } from 'sonner';
import { Download, Eye, Trash2, CheckCircle } from 'lucide-react';
import * as XLSX from 'xlsx';

interface Address {
  address_line1?: string;
  address_line2?: string;
  city?: string;
  postal_code?: string;
  country?: string;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);
  const [completingOrderId, setCompletingOrderId] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();

    const channel = supabase
      .channel('orders_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        loadOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadOrders = async () => {
    try {
      const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (data) setOrders(data);
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleViewOrder = async (order: Order) => {
    setSelectedOrder(order);
    const { data } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', order.id);
    if (data) setOrderItems(data);
    setDialogOpen(true);
  };

  const handleMarkAsCompleted = async (orderId: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'Completed' })
        .eq('id', orderId);

      if (error) throw error;

      toast.success('Order marked as completed');
      loadOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Failed to update order status');
    } finally {
      setCompletingOrderId(null);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      // Delete order items first
      const { error: itemsError } = await supabase
        .from('order_items')
        .delete()
        .eq('order_id', orderId);

      if (itemsError) throw itemsError;

      // Delete order
      const { error: orderError } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId);

      if (orderError) throw orderError;

      toast.success('Order deleted successfully');
      loadOrders();
    } catch (error) {
      console.error('Error deleting order:', error);
      toast.error('Failed to delete order');
    } finally {
      setDeletingOrderId(null);
    }
  };

  const exportToExcel = () => {
    const data = orders.map((order) => ({
      'Order ID': order.id.slice(0, 8),
      Date: new Date(order.created_at).toLocaleDateString(),
      Customer: order.contact_name || 'N/A',
      Phone: order.contact_phone || 'N/A',
      Email: order.contact_email || 'N/A',
      Status: order.status,
      Total: `Rs ${(order.total || 0).toFixed(2)}`,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Orders');
    XLSX.writeFile(wb, `orders_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Orders exported to Excel');
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'new':
        return 'bg-blue-100 text-blue-800';
      case 'pending payment':
        return 'bg-yellow-100 text-yellow-800';
      case 'paid':
        return 'bg-purple-100 text-purple-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusDisplay = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  const formatAddress = (address: string | Address | null | undefined): string => {
    if (!address) return 'N/A';
    if (typeof address === 'string') return address;
    const { address_line1, address_line2, city, postal_code, country } = address;
    return [address_line1, address_line2, city, postal_code, country].filter(Boolean).join(', ');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Manage Orders</h1>
          <Button onClick={exportToExcel} disabled={orders.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Export to Excel
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-gray-500">No orders yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">Order #{order.id.slice(0, 8)}</h3>
                        <Badge className={getStatusColor(order.status)}>
                          {getStatusDisplay(order.status)}
                        </Badge>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Customer: {order.contact_name || 'N/A'}</p>
                          <p className="text-gray-600">Phone: {order.contact_phone || 'N/A'}</p>
                          <p className="text-gray-600">Email: {order.contact_email || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">
                            Date: {new Date(order.created_at).toLocaleDateString()}
                          </p>
                          <p className="text-gray-600">
                            Time: {new Date(order.created_at).toLocaleTimeString()}
                          </p>
                          <p className="font-bold text-lg mt-1">Rs {(order.total || 0).toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      <Button variant="outline" size="sm" onClick={() => handleViewOrder(order)}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </Button>
                      {order.status.toLowerCase() !== 'completed' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCompletingOrderId(order.id)}
                          className="text-green-600 border-green-300 hover:bg-green-50"
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Mark Completed
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeletingOrderId(order.id)}
                        className="text-red-600 border-red-300 hover:bg-red-50"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Order Details</DialogTitle>
            </DialogHeader>
            {selectedOrder && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2">Customer Information</h3>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-1">
                    <p>Name: {selectedOrder.contact_name || 'N/A'}</p>
                    <p>Phone: {selectedOrder.contact_phone || 'N/A'}</p>
                    <p>Email: {selectedOrder.contact_email || 'N/A'}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Shipping Address</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p>{formatAddress(selectedOrder.shipping_address)}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Billing Address</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p>{formatAddress(selectedOrder.billing_address)}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Order Items</h3>
                  <div className="space-y-3">
                    {orderItems.map((item) => (
                      <div key={item.id} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium">{item.product_title || 'Product'}</p>
                            {item.variations && (
                              <p className="text-sm text-gray-600">
                                {typeof item.variations === 'object'
                                  ? Object.entries(item.variations)
                                      .map(([k, v]) => `${k}: ${v}`)
                                      .join(', ')
                                  : ''}
                              </p>
                            )}
                            <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">Rs {(item.price || 0).toFixed(2)}</p>
                            <p className="text-sm text-gray-600">
                              Total: Rs {((item.price || 0) * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center text-xl font-bold">
                    <span>Total Amount</span>
                    <span className="text-blue-600">Rs {(selectedOrder.total || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Mark as Completed Dialog */}
        <AlertDialog open={!!completingOrderId} onOpenChange={() => setCompletingOrderId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Mark Order as Completed?</AlertDialogTitle>
              <AlertDialogDescription>
                This will update the order status to "Completed". You can change it back later if needed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => completingOrderId && handleMarkAsCompleted(completingOrderId)}
                className="bg-green-600 hover:bg-green-700"
              >
                Mark as Completed
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete Order Dialog */}
        <AlertDialog open={!!deletingOrderId} onOpenChange={() => setDeletingOrderId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Order?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to permanently delete this order? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deletingOrderId && handleDeleteOrder(deletingOrderId)}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete Order
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}