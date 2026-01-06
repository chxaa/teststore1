import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase, HomepageSettings } from '@/lib/supabase';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import { Upload, Save, Eye } from 'lucide-react';

export default function AdminHomepage() {
  const [settings, setSettings] = useState<HomepageSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('homepage_settings')
        .select('*')
        .single();

      if (error) throw error;
      setSettings(data);
    } catch (error) {
      console.error('Error loading homepage settings:', error);
      toast.error('Failed to load homepage settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('homepage_settings')
        .update({
          title: settings.title,
          subtitle: settings.subtitle,
          men_button_text: settings.men_button_text,
          women_button_text: settings.women_button_text,
          hero_image_url: settings.hero_image_url,
          updated_at: new Date().toISOString(),
        })
        .eq('id', settings.id);

      if (error) throw error;

      toast.success('Homepage settings saved successfully');
    } catch (error) {
      console.error('Error saving homepage settings:', error);
      toast.error('Failed to save homepage settings');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `homepage-hero-${Date.now()}.${fileExt}`;
      const filePath = `homepage/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

      setSettings((prev) => prev ? { ...prev, hero_image_url: publicUrl } : null);
      toast.success('Image uploaded successfully');
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    }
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
          <p className="text-gray-500">No homepage settings found</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Homepage Editor</h1>
            <p className="text-gray-600 mt-1">
              Customize your homepage content, hero section, and call-to-action buttons
            </p>
          </div>
          <div className="flex gap-3">
            <a href="/" target="_blank" rel="noopener noreferrer">
              <Button variant="outline">
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </Button>
            </a>
            <Button onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>

        {/* Hero Section Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Hero Section</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Left Column - Text Content */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Main Title</Label>
                  <Input
                    id="title"
                    value={settings.title}
                    onChange={(e) =>
                      setSettings({ ...settings, title: e.target.value })
                    }
                    placeholder="Welcome to MyStore.mu"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Large headline displayed on homepage
                  </p>
                </div>

                <div>
                  <Label htmlFor="subtitle">Subtitle</Label>
                  <Textarea
                    id="subtitle"
                    value={settings.subtitle}
                    onChange={(e) =>
                      setSettings({ ...settings, subtitle: e.target.value })
                    }
                    placeholder="Discover Premium Fashion"
                    rows={3}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Supporting text below the main title
                  </p>
                </div>

                <div>
                  <Label htmlFor="men-button">Men Button Text</Label>
                  <Input
                    id="men-button"
                    value={settings.men_button_text}
                    onChange={(e) =>
                      setSettings({ ...settings, men_button_text: e.target.value })
                    }
                    placeholder="Shop Men"
                  />
                </div>

                <div>
                  <Label htmlFor="women-button">Women Button Text</Label>
                  <Input
                    id="women-button"
                    value={settings.women_button_text}
                    onChange={(e) =>
                      setSettings({ ...settings, women_button_text: e.target.value })
                    }
                    placeholder="Shop Women"
                  />
                </div>
              </div>

              {/* Right Column - Hero Image */}
              <div className="space-y-4">
                <Label>Hero Background Image</Label>
                {settings.hero_image_url ? (
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100">
                    <img
                      src={settings.hero_image_url}
                      alt="Homepage hero"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <label htmlFor="hero-image">
                        <Button variant="secondary" size="sm" asChild>
                          <span className="cursor-pointer">
                            <Upload className="h-4 w-4 mr-2" />
                            Change Image
                          </span>
                        </Button>
                      </label>
                    </div>
                  </div>
                ) : (
                  <label
                    htmlFor="hero-image"
                    className="flex flex-col items-center justify-center aspect-video border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400 transition-colors cursor-pointer"
                  >
                    <Upload className="h-12 w-12 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600">Click to upload hero image</span>
                    <span className="text-xs text-gray-400 mt-1">
                      Recommended: 1920x1080px
                    </span>
                  </label>
                )}
                <input
                  id="hero-image"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file);
                  }}
                />

                {settings.hero_image_url && (
                  <div className="flex gap-2">
                    <a
                      href={settings.hero_image_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1"
                    >
                      <Button variant="outline" size="sm" className="w-full">
                        <Eye className="h-4 w-4 mr-2" />
                        Preview Image
                      </Button>
                    </a>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSettings({ ...settings, hero_image_url: '' })
                      }
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="relative h-96 rounded-lg overflow-hidden bg-cover bg-center"
              style={{
                backgroundImage: settings.hero_image_url
                  ? `url(${settings.hero_image_url})`
                  : 'linear-gradient(to right, #000, #333)',
              }}
            >
              <div className="absolute inset-0 bg-black bg-opacity-50" />
              <div className="relative h-full flex flex-col items-center justify-center text-center text-white p-8">
                <h1 className="text-5xl font-bold mb-4">{settings.title}</h1>
                <p className="text-xl mb-8 max-w-2xl">{settings.subtitle}</p>
                <div className="flex gap-4">
                  <div className="px-8 py-3 bg-white text-black rounded-lg font-medium">
                    {settings.men_button_text}
                  </div>
                  <div className="px-8 py-3 bg-white text-black rounded-lg font-medium">
                    {settings.women_button_text}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}