import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { supabase, GenderSection } from '@/lib/supabase';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import { Upload, Save, Eye } from 'lucide-react';

export default function AdminGenderSections() {
  const [sections, setSections] = useState<GenderSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSections();
  }, []);

  const loadSections = async () => {
    try {
      const { data, error } = await supabase
        .from('gender_sections')
        .select('*')
        .order('display_order');

      if (error) throw error;
      setSections(data || []);
    } catch (error) {
      console.error('Error loading gender sections:', error);
      toast.error('Failed to load gender sections');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id: string, updates: Partial<GenderSection>) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('gender_sections')
        .update(updates)
        .eq('id', id);

      if (error) throw error;

      setSections((prev) =>
        prev.map((section) =>
          section.id === id ? { ...section, ...updates } : section
        )
      );

      toast.success('Gender section updated successfully');
    } catch (error) {
      console.error('Error updating gender section:', error);
      toast.error('Failed to update gender section');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (id: string, file: File) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${id}-${Date.now()}.${fileExt}`;
      const filePath = `gender-sections/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

      await handleUpdate(id, { hero_image_url: publicUrl });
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

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gender Sections</h1>
          <p className="text-gray-600 mt-1">
            Manage Men and Women section settings, hero banners, and visibility
          </p>
        </div>

        {/* Sections */}
        <div className="grid gap-6">
          {sections.map((section) => (
            <Card key={section.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl capitalize">{section.name} Section</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Label htmlFor={`enabled-${section.id}`}>Enabled</Label>
                    <Switch
                      id={`enabled-${section.id}`}
                      checked={section.enabled}
                      onCheckedChange={(checked) =>
                        handleUpdate(section.id, { enabled: checked })
                      }
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor={`name-${section.id}`}>Section Name</Label>
                      <Input
                        id={`name-${section.id}`}
                        value={section.name}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((s) =>
                              s.id === section.id ? { ...s, name: e.target.value } : s
                            )
                          )
                        }
                        onBlur={() => handleUpdate(section.id, { name: section.name })}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Display name for this section
                      </p>
                    </div>

                    <div>
                      <Label htmlFor={`headline-${section.id}`}>Headline</Label>
                      <Input
                        id={`headline-${section.id}`}
                        value={section.headline || ''}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((s) =>
                              s.id === section.id ? { ...s, headline: e.target.value } : s
                            )
                          )
                        }
                        onBlur={() =>
                          handleUpdate(section.id, { headline: section.headline })
                        }
                        placeholder="e.g., Men's Fashion"
                      />
                    </div>

                    <div>
                      <Label htmlFor={`description-${section.id}`}>Description</Label>
                      <Textarea
                        id={`description-${section.id}`}
                        value={section.description || ''}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((s) =>
                              s.id === section.id
                                ? { ...s, description: e.target.value }
                                : s
                            )
                          )
                        }
                        onBlur={() =>
                          handleUpdate(section.id, { description: section.description })
                        }
                        placeholder="Brief description for this section"
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor={`order-${section.id}`}>Display Order</Label>
                      <Input
                        id={`order-${section.id}`}
                        type="number"
                        value={section.display_order}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((s) =>
                              s.id === section.id
                                ? { ...s, display_order: parseInt(e.target.value) }
                                : s
                            )
                          )
                        }
                        onBlur={() =>
                          handleUpdate(section.id, {
                            display_order: section.display_order,
                          })
                        }
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Lower numbers appear first
                      </p>
                    </div>
                  </div>

                  {/* Right Column - Hero Image */}
                  <div className="space-y-4">
                    <Label>Hero Banner Image</Label>
                    {section.hero_image_url ? (
                      <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100">
                        <img
                          src={section.hero_image_url}
                          alt={`${section.name} hero`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                          <label htmlFor={`image-${section.id}`}>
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
                        htmlFor={`image-${section.id}`}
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
                      id={`image-${section.id}`}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(section.id, file);
                      }}
                    />

                    {section.hero_image_url && (
                      <div className="flex gap-2">
                        <a
                          href={section.hero_image_url}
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
                            handleUpdate(section.id, { hero_image_url: '' })
                          }
                        >
                          Remove
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Preview Link */}
                <div className="pt-4 border-t">
                  <a href={`/${section.slug}`} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      Preview {section.name} Page
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}