import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { supabase, WhatsAppSettings } from '@/lib/supabase';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import { Save, MessageSquare, Eye } from 'lucide-react';

export default function AdminWhatsApp() {
  const [settings, setSettings] = useState<WhatsAppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('whatsapp_settings')
        .select('*')
        .single();

      if (error) {
        // If no settings exist, create default
        const { data: newData, error: insertError } = await supabase
          .from('whatsapp_settings')
          .insert({
            enabled: false,
            phone_number: '',
            message_template: 'Hello! I would like to order:\n\n{order_details}\n\nTotal: Rs {total_amount}\n\nName: {customer_name}\nPhone: {customer_phone}\nAddress: {customer_address}',
          })
          .select()
          .single();

        if (insertError) throw insertError;
        setSettings(newData);
      } else {
        setSettings(data);
      }
    } catch (error) {
      console.error('Error loading WhatsApp settings:', error);
      toast.error('Failed to load WhatsApp settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('whatsapp_settings')
        .update({
          enabled: settings.enabled,
          phone_number: settings.phone_number,
          message_template: settings.message_template,
          updated_at: new Date().toISOString(),
        })
        .eq('id', settings.id);

      if (error) throw error;

      toast.success('WhatsApp settings saved successfully');
    } catch (error) {
      console.error('Error saving WhatsApp settings:', error);
      toast.error('Failed to save WhatsApp settings');
    } finally {
      setSaving(false);
    }
  };

  const getPreviewMessage = () => {
    if (!settings) return '';

    return settings.message_template
      .replace('{order_details}', '1x Product Name - Rs 1,000')
      .replace('{total_amount}', '1,000')
      .replace('{customer_name}', 'John Doe')
      .replace('{customer_phone}', '+230 5123 4567')
      .replace('{customer_address}', '123 Main Street, Port Louis');
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!settings) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Failed to load WhatsApp settings</p>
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
            <h1 className="text-3xl font-bold text-gray-900">WhatsApp Settings</h1>
            <p className="text-gray-600 mt-1">
              Configure WhatsApp checkout for direct customer orders
            </p>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>

        {/* Enable/Disable */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>WhatsApp Checkout</CardTitle>
                <p className="text-sm text-gray-500 mt-1">
                  Allow customers to complete orders via WhatsApp
                </p>
              </div>
              <Switch
                checked={settings.enabled}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, enabled: checked })
                }
              />
            </div>
          </CardHeader>
        </Card>

        {/* Phone Number */}
        <Card>
          <CardHeader>
            <CardTitle>Business Phone Number</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="phone">WhatsApp Number</Label>
              <Input
                id="phone"
                value={settings.phone_number}
                onChange={(e) =>
                  setSettings({ ...settings, phone_number: e.target.value })
                }
                placeholder="+230 5123 4567"
              />
              <p className="text-xs text-gray-500 mt-1">
                Include country code (e.g., +230 for Mauritius)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Message Template */}
        <Card>
          <CardHeader>
            <CardTitle>Message Template</CardTitle>
            <p className="text-sm text-gray-500">
              Customize the message sent to WhatsApp. Use variables in curly braces.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="template">Template</Label>
              <Textarea
                id="template"
                value={settings.message_template}
                onChange={(e) =>
                  setSettings({ ...settings, message_template: e.target.value })
                }
                rows={8}
                className="font-mono text-sm"
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="font-medium text-blue-900 mb-2">Available Variables:</p>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>
                  <code className="bg-blue-100 px-2 py-1 rounded">
                    {'{order_details}'}
                  </code>{' '}
                  - List of ordered items
                </li>
                <li>
                  <code className="bg-blue-100 px-2 py-1 rounded">
                    {'{total_amount}'}
                  </code>{' '}
                  - Total order amount
                </li>
                <li>
                  <code className="bg-blue-100 px-2 py-1 rounded">
                    {'{customer_name}'}
                  </code>{' '}
                  - Customer name
                </li>
                <li>
                  <code className="bg-blue-100 px-2 py-1 rounded">
                    {'{customer_phone}'}
                  </code>{' '}
                  - Customer phone
                </li>
                <li>
                  <code className="bg-blue-100 px-2 py-1 rounded">
                    {'{customer_address}'}
                  </code>{' '}
                  - Delivery address
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Eye className="h-5 w-5 mr-2" />
              Message Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <MessageSquare className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-2">WhatsApp Message:</p>
                  <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans">
                    {getPreviewMessage()}
                  </pre>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="bg-gray-50">
          <CardHeader>
            <CardTitle>How It Works</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              <li>Customer adds products to cart and proceeds to checkout</li>
              <li>Customer fills in their details (name, phone, address)</li>
              <li>
                On clicking "Checkout via WhatsApp", a pre-filled message opens in WhatsApp
              </li>
              <li>Customer sends the message to your business number</li>
              <li>You receive the order details and can confirm with the customer</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}