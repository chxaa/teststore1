import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Save, Upload, RotateCcw, Eye } from 'lucide-react';

interface BrandingSettings {
  logo_url: string;
  footer_logo_url: string;
  favicon_url: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  text_color: string;
  background_color: string;
  heading_font: string;
  body_font: string;
  font_size_scale: string;
  button_style: string;
  spacing_scale: string;
}

const FONT_OPTIONS = [
  'Inter',
  'Roboto',
  'Open Sans',
  'Montserrat',
  'Playfair Display',
  'Lora',
  'Poppins',
  'Raleway',
];

const BUTTON_STYLES = [
  { value: 'rounded', label: 'Rounded', class: 'rounded-lg' },
  { value: 'square', label: 'Square', class: 'rounded-none' },
  { value: 'pill', label: 'Pill', class: 'rounded-full' },
];

const SPACING_SCALES = [
  { value: 'compact', label: 'Compact' },
  { value: 'normal', label: 'Normal' },
  { value: 'spacious', label: 'Spacious' },
];

export default function AdminBranding() {
  const [settings, setSettings] = useState<BrandingSettings>({
    logo_url: '',
    footer_logo_url: '',
    favicon_url: '',
    primary_color: '#000000',
    secondary_color: '#1A1A1A',
    accent_color: '#E63946',
    text_color: '#111827',
    background_color: '#FFFFFF',
    heading_font: 'Inter',
    body_font: 'Inter',
    font_size_scale: 'normal',
    button_style: 'rounded',
    spacing_scale: 'normal',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .single();

      if (error) throw error;

      if (data) {
        setSettings({
          logo_url: data.logo_url || '',
          footer_logo_url: data.footer_logo_url || '',
          favicon_url: data.favicon_url || '',
          primary_color: data.primary_color || '#000000',
          secondary_color: data.secondary_color || '#1A1A1A',
          accent_color: data.accent_color || '#E63946',
          text_color: data.text_color || '#111827',
          background_color: data.background_color || '#FFFFFF',
          heading_font: data.heading_font || 'Inter',
          body_font: data.body_font || 'Inter',
          font_size_scale: data.font_size_scale || 'normal',
          button_style: data.button_style || 'rounded',
          spacing_scale: data.spacing_scale || 'normal',
        });
      }
    } catch (error) {
      console.error('Error loading branding settings:', error);
      toast.error('Failed to load branding settings');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    type: 'logo' | 'footer_logo' | 'favicon'
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(type);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${type}-${Date.now()}.${fileExt}`;
      const filePath = `branding/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from('images').getPublicUrl(filePath);

      const fieldName =
        type === 'logo' ? 'logo_url' : type === 'footer_logo' ? 'footer_logo_url' : 'favicon_url';

      setSettings({ ...settings, [fieldName]: publicUrl });
      toast.success('Image uploaded successfully');
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    } finally {
      setUploading(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({
          logo_url: settings.logo_url,
          footer_logo_url: settings.footer_logo_url,
          favicon_url: settings.favicon_url,
          primary_color: settings.primary_color,
          secondary_color: settings.secondary_color,
          accent_color: settings.accent_color,
          text_color: settings.text_color,
          background_color: settings.background_color,
          heading_font: settings.heading_font,
          body_font: settings.body_font,
          font_size_scale: settings.font_size_scale,
          button_style: settings.button_style,
          spacing_scale: settings.spacing_scale,
          updated_at: new Date().toISOString(),
        })
        .eq('id', '1');

      if (error) throw error;

      // Apply CSS variables
      document.documentElement.style.setProperty('--primary-color', settings.primary_color);
      document.documentElement.style.setProperty('--secondary-color', settings.secondary_color);
      document.documentElement.style.setProperty('--accent-color', settings.accent_color);

      toast.success('Branding settings saved successfully');
    } catch (error) {
      console.error('Error saving branding settings:', error);
      toast.error('Failed to save branding settings');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!confirm('Reset all branding settings to defaults?')) return;

    setSettings({
      logo_url: '',
      footer_logo_url: '',
      favicon_url: '',
      primary_color: '#000000',
      secondary_color: '#1A1A1A',
      accent_color: '#E63946',
      text_color: '#111827',
      background_color: '#FFFFFF',
      heading_font: 'Inter',
      body_font: 'Inter',
      font_size_scale: 'normal',
      button_style: 'rounded',
      spacing_scale: 'normal',
    });
    toast.success('Settings reset to defaults');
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

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Branding Panel</h1>
            <p className="text-gray-600 mt-1">
              Customize your brand identity, colors, and typography
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Button variant="outline" onClick={() => window.open('/', '_blank')}>
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="logos" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-4">
            <TabsTrigger value="logos">Logos</TabsTrigger>
            <TabsTrigger value="colors">Colors</TabsTrigger>
            <TabsTrigger value="typography">Typography</TabsTrigger>
            <TabsTrigger value="styles">Styles</TabsTrigger>
          </TabsList>

          {/* Logos Tab */}
          <TabsContent value="logos" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Header Logo</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {settings.logo_url && (
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <img
                        src={settings.logo_url}
                        alt="Logo"
                        className="max-h-20 mx-auto object-contain"
                      />
                    </div>
                  )}
                  <div>
                    <Label htmlFor="logo" className="cursor-pointer">
                      <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                        <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600">
                          {uploading === 'logo' ? 'Uploading...' : 'Click to upload'}
                        </p>
                      </div>
                    </Label>
                    <Input
                      id="logo"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, 'logo')}
                      disabled={uploading === 'logo'}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Footer Logo</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {settings.footer_logo_url && (
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <img
                        src={settings.footer_logo_url}
                        alt="Footer Logo"
                        className="max-h-20 mx-auto object-contain"
                      />
                    </div>
                  )}
                  <div>
                    <Label htmlFor="footer-logo" className="cursor-pointer">
                      <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                        <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600">
                          {uploading === 'footer_logo' ? 'Uploading...' : 'Click to upload'}
                        </p>
                      </div>
                    </Label>
                    <Input
                      id="footer-logo"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, 'footer_logo')}
                      disabled={uploading === 'footer_logo'}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Favicon</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {settings.favicon_url && (
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <img
                        src={settings.favicon_url}
                        alt="Favicon"
                        className="h-16 w-16 mx-auto object-contain"
                      />
                    </div>
                  )}
                  <div>
                    <Label htmlFor="favicon" className="cursor-pointer">
                      <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                        <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600">
                          {uploading === 'favicon' ? 'Uploading...' : 'Click to upload'}
                        </p>
                      </div>
                    </Label>
                    <Input
                      id="favicon"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, 'favicon')}
                      disabled={uploading === 'favicon'}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Colors Tab */}
          <TabsContent value="colors" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Color Scheme</CardTitle>
                <p className="text-sm text-gray-500">
                  Define your brand colors for consistent styling
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="primary">Primary Color</Label>
                    <div className="flex items-center space-x-3 mt-2">
                      <Input
                        id="primary"
                        type="color"
                        value={settings.primary_color}
                        onChange={(e) =>
                          setSettings({ ...settings, primary_color: e.target.value })
                        }
                        className="w-20 h-12 cursor-pointer"
                      />
                      <Input
                        value={settings.primary_color}
                        onChange={(e) =>
                          setSettings({ ...settings, primary_color: e.target.value })
                        }
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="secondary">Secondary Color</Label>
                    <div className="flex items-center space-x-3 mt-2">
                      <Input
                        id="secondary"
                        type="color"
                        value={settings.secondary_color}
                        onChange={(e) =>
                          setSettings({ ...settings, secondary_color: e.target.value })
                        }
                        className="w-20 h-12 cursor-pointer"
                      />
                      <Input
                        value={settings.secondary_color}
                        onChange={(e) =>
                          setSettings({ ...settings, secondary_color: e.target.value })
                        }
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="accent">Accent Color</Label>
                    <div className="flex items-center space-x-3 mt-2">
                      <Input
                        id="accent"
                        type="color"
                        value={settings.accent_color}
                        onChange={(e) =>
                          setSettings({ ...settings, accent_color: e.target.value })
                        }
                        className="w-20 h-12 cursor-pointer"
                      />
                      <Input
                        value={settings.accent_color}
                        onChange={(e) =>
                          setSettings({ ...settings, accent_color: e.target.value })
                        }
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="text">Text Color</Label>
                    <div className="flex items-center space-x-3 mt-2">
                      <Input
                        id="text"
                        type="color"
                        value={settings.text_color}
                        onChange={(e) =>
                          setSettings({ ...settings, text_color: e.target.value })
                        }
                        className="w-20 h-12 cursor-pointer"
                      />
                      <Input
                        value={settings.text_color}
                        onChange={(e) =>
                          setSettings({ ...settings, text_color: e.target.value })
                        }
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="background">Background Color</Label>
                    <div className="flex items-center space-x-3 mt-2">
                      <Input
                        id="background"
                        type="color"
                        value={settings.background_color}
                        onChange={(e) =>
                          setSettings({ ...settings, background_color: e.target.value })
                        }
                        className="w-20 h-12 cursor-pointer"
                      />
                      <Input
                        value={settings.background_color}
                        onChange={(e) =>
                          setSettings({ ...settings, background_color: e.target.value })
                        }
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Color Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Color Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-4">
                  <div className="text-center">
                    <div
                      className="h-24 rounded-lg mb-2"
                      style={{ backgroundColor: settings.primary_color }}
                    ></div>
                    <p className="text-xs text-gray-600">Primary</p>
                  </div>
                  <div className="text-center">
                    <div
                      className="h-24 rounded-lg mb-2"
                      style={{ backgroundColor: settings.secondary_color }}
                    ></div>
                    <p className="text-xs text-gray-600">Secondary</p>
                  </div>
                  <div className="text-center">
                    <div
                      className="h-24 rounded-lg mb-2"
                      style={{ backgroundColor: settings.accent_color }}
                    ></div>
                    <p className="text-xs text-gray-600">Accent</p>
                  </div>
                  <div className="text-center">
                    <div
                      className="h-24 rounded-lg mb-2 border"
                      style={{ backgroundColor: settings.text_color }}
                    ></div>
                    <p className="text-xs text-gray-600">Text</p>
                  </div>
                  <div className="text-center">
                    <div
                      className="h-24 rounded-lg mb-2 border"
                      style={{ backgroundColor: settings.background_color }}
                    ></div>
                    <p className="text-xs text-gray-600">Background</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Typography Tab */}
          <TabsContent value="typography" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Typography Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="heading-font">Heading Font</Label>
                    <Select
                      value={settings.heading_font}
                      onValueChange={(value) =>
                        setSettings({ ...settings, heading_font: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FONT_OPTIONS.map((font) => (
                          <SelectItem key={font} value={font}>
                            {font}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="body-font">Body Font</Label>
                    <Select
                      value={settings.body_font}
                      onValueChange={(value) => setSettings({ ...settings, body_font: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FONT_OPTIONS.map((font) => (
                          <SelectItem key={font} value={font}>
                            {font}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Font Size Scale</Label>
                  <div className="grid grid-cols-3 gap-4 mt-2">
                    {['small', 'normal', 'large'].map((scale) => (
                      <button
                        key={scale}
                        onClick={() => setSettings({ ...settings, font_size_scale: scale })}
                        className={`p-4 border rounded-lg text-center capitalize ${
                          settings.font_size_scale === scale
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200'
                        }`}
                      >
                        {scale}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Typography Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Typography Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div style={{ fontFamily: settings.heading_font }}>
                    <h1 className="text-4xl font-bold mb-2">Heading 1</h1>
                    <h2 className="text-3xl font-bold mb-2">Heading 2</h2>
                    <h3 className="text-2xl font-bold">Heading 3</h3>
                  </div>
                  <div style={{ fontFamily: settings.body_font }}>
                    <p className="text-base">
                      This is body text. The quick brown fox jumps over the lazy dog.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Styles Tab */}
          <TabsContent value="styles" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Button Style</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  {BUTTON_STYLES.map((style) => (
                    <button
                      key={style.value}
                      onClick={() => setSettings({ ...settings, button_style: style.value })}
                      className={`p-6 border rounded-lg text-center ${
                        settings.button_style === style.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <div className="mb-3">
                        <div
                          className={`h-12 bg-blue-600 text-white flex items-center justify-center ${style.class}`}
                        >
                          Button
                        </div>
                      </div>
                      <p className="font-medium">{style.label}</p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Spacing Scale</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  {SPACING_SCALES.map((scale) => (
                    <button
                      key={scale.value}
                      onClick={() => setSettings({ ...settings, spacing_scale: scale.value })}
                      className={`p-6 border rounded-lg text-center ${
                        settings.spacing_scale === scale.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <p className="font-medium">{scale.label}</p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}