import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useCart } from '@/contexts/CartContext';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [sameAsShipping, setSameAsShipping] = useState(true);

  const [formData, setFormData] = useState({
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    shippingAddress1: '',
    shippingAddress2: '',
    shippingCity: '',
    shippingPostal: '',
    billingAddress1: '',
    billingAddress2: '',
    billingCity: '',
    billingPostal: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.contactPhone) {
      toast.error('Phone number is required');
      return;
    }

    if (!formData.shippingAddress1 || !formData.shippingCity) {
      toast.error('Please fill in shipping address');
      return;
    }

    setLoading(true);

    try {
      const shippingAddress = {
        address_line1: formData.shippingAddress1,
        address_line2: formData.shippingAddress2,
        city: formData.shippingCity,
        postal_code: formData.shippingPostal,
        country: 'Mauritius',
      };

      const billingAddress = sameAsShipping
        ? shippingAddress
        : {
            address_line1: formData.billingAddress1,
            address_line2: formData.billingAddress2,
            city: formData.billingCity,
            postal_code: formData.billingPostal,
            country: 'Mauritius',
          };

      // Create order without status field (let database use default)
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          total,
          contact_name: formData.contactName || null,
          contact_phone: formData.contactPhone,
          contact_email: formData.contactEmail || null,
          shipping_address: shippingAddress,
          billing_address: billingAddress,
        })
        .select()
        .single();

      if (orderError) {
        console.error('Order creation error:', orderError);
        throw orderError;
      }

      // Create order items
      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_title: item.title,
        price: item.price,
        quantity: item.quantity,
        variations: item.variations || null,
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);

      if (itemsError) throw itemsError;

      // Build WhatsApp message
      const customerName = formData.contactName || 'Customer';
      const itemsList = items
        .map((item) => {
          const variations = item.variations
            ? Object.entries(item.variations)
                .map(([key, value]) => `${key}: ${value}`)
                .join(', ')
            : '';
          return `- ${item.title}${variations ? ` (${variations})` : ''} x${item.quantity} @ Rs ${item.price.toFixed(2)} = Rs ${(item.price * item.quantity).toFixed(2)}`;
        })
        .join('\n');

      const message = `
*New Order - MyStore.mu*

*Customer Details:*
Name: ${customerName}
Phone: ${formData.contactPhone}
${formData.contactEmail ? `Email: ${formData.contactEmail}` : ''}

*Shipping Address:*
${formData.shippingAddress1}
${formData.shippingAddress2 ? formData.shippingAddress2 : ''}
${formData.shippingCity}${formData.shippingPostal ? `, ${formData.shippingPostal}` : ''}
Mauritius

*Order Details:*
${itemsList}

*Total Amount: Rs ${total.toFixed(2)}*

*Payment Instructions:*
Payment Method: JUICE
Bank: MCB
Account Number: 000452079829

Please send a screenshot of Proof of Payment via WhatsApp, including your NAME.
      `.trim();

      const whatsappUrl = `https://wa.me/23059167630?text=${encodeURIComponent(message)}`;

      // Clear cart and redirect
      clearCart();
      toast.success('Order placed successfully!');

      // Redirect to WhatsApp
      window.location.href = whatsappUrl;
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="contactName">Full Name (Optional)</Label>
                    <Input
                      id="contactName"
                      name="contactName"
                      value={formData.contactName}
                      onChange={handleChange}
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contactPhone">
                      Phone Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="contactPhone"
                      name="contactPhone"
                      type="tel"
                      required
                      value={formData.contactPhone}
                      onChange={handleChange}
                      placeholder="+230 5XXX XXXX"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contactEmail">Email (Optional)</Label>
                    <Input
                      id="contactEmail"
                      name="contactEmail"
                      type="email"
                      value={formData.contactEmail}
                      onChange={handleChange}
                      placeholder="john@example.com"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Shipping Address */}
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Address</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="shippingAddress1">
                      Address Line 1 <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="shippingAddress1"
                      name="shippingAddress1"
                      required
                      value={formData.shippingAddress1}
                      onChange={handleChange}
                      placeholder="Street address"
                    />
                  </div>
                  <div>
                    <Label htmlFor="shippingAddress2">Address Line 2 (Optional)</Label>
                    <Input
                      id="shippingAddress2"
                      name="shippingAddress2"
                      value={formData.shippingAddress2}
                      onChange={handleChange}
                      placeholder="Apartment, suite, etc."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="shippingCity">
                        City <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="shippingCity"
                        name="shippingCity"
                        required
                        value={formData.shippingCity}
                        onChange={handleChange}
                        placeholder="Port Louis"
                      />
                    </div>
                    <div>
                      <Label htmlFor="shippingPostal">Postal Code (Optional)</Label>
                      <Input
                        id="shippingPostal"
                        name="shippingPostal"
                        value={formData.shippingPostal}
                        onChange={handleChange}
                        placeholder="11000"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Billing Address */}
              <Card>
                <CardHeader>
                  <CardTitle>Billing Address</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="sameAsShipping"
                      checked={sameAsShipping}
                      onCheckedChange={(checked) => setSameAsShipping(checked as boolean)}
                    />
                    <Label htmlFor="sameAsShipping" className="cursor-pointer">
                      Same as shipping address
                    </Label>
                  </div>

                  {!sameAsShipping && (
                    <>
                      <div>
                        <Label htmlFor="billingAddress1">
                          Address Line 1 <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="billingAddress1"
                          name="billingAddress1"
                          required={!sameAsShipping}
                          value={formData.billingAddress1}
                          onChange={handleChange}
                          placeholder="Street address"
                        />
                      </div>
                      <div>
                        <Label htmlFor="billingAddress2">Address Line 2 (Optional)</Label>
                        <Input
                          id="billingAddress2"
                          name="billingAddress2"
                          value={formData.billingAddress2}
                          onChange={handleChange}
                          placeholder="Apartment, suite, etc."
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="billingCity">
                            City <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="billingCity"
                            name="billingCity"
                            required={!sameAsShipping}
                            value={formData.billingCity}
                            onChange={handleChange}
                            placeholder="Port Louis"
                          />
                        </div>
                        <div>
                          <Label htmlFor="billingPostal">Postal Code (Optional)</Label>
                          <Input
                            id="billingPostal"
                            name="billingPostal"
                            value={formData.billingPostal}
                            onChange={handleChange}
                            placeholder="11000"
                          />
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Payment Instructions */}
              <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                  <CardTitle>Payment Instructions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="font-semibold">Payment Method: JUICE</p>
                  <p className="font-semibold">Bank: MCB</p>
                  <p className="font-semibold">Account Number: 000452079829</p>
                  <p className="text-sm text-gray-700 mt-4">
                    After placing your order, you will be redirected to WhatsApp. Please send a
                    screenshot of your Proof of Payment, including your NAME, to{' '}
                    <strong>+230 59167630</strong>.
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-20">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-6">
                    {items.map((item) => (
                      <div
                        key={`${item.id}-${JSON.stringify(item.variations)}`}
                        className="flex justify-between text-sm"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{item.title}</p>
                          {item.variations && (
                            <p className="text-xs text-gray-500">
                              {Object.entries(item.variations)
                                .map(([k, v]) => `${k}: ${v}`)
                                .join(', ')}
                            </p>
                          )}
                          <p className="text-gray-600">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-medium">Rs {(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    ))}

                    <div className="border-t pt-3">
                      <div className="flex justify-between text-xl font-bold">
                        <span>Total</span>
                        <span className="text-blue-600">Rs {total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <Button type="submit" className="w-full" size="lg" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      'Complete Order'
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}