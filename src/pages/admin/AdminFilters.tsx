import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase, ProductAttribute, ProductFilter, Category } from '@/lib/supabase';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Trash2, Edit } from 'lucide-react';

export default function AdminFilters() {
  const [attributes, setAttributes] = useState<ProductAttribute[]>([]);
  const [filters, setFilters] = useState<ProductFilter[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAttribute, setEditingAttribute] = useState<ProductAttribute | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'size' as 'size' | 'color' | 'style' | 'material',
    values: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [attributesRes, filtersRes, categoriesRes] = await Promise.all([
        supabase.from('product_attributes').select('*').order('created_at', { ascending: false }),
        supabase.from('product_filters').select('*').order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('name'),
      ]);

      if (attributesRes.data) setAttributes(attributesRes.data);
      if (filtersRes.data) setFilters(filtersRes.data);
      if (categoriesRes.data) setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load filters and attributes');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAttribute = async () => {
    try {
      const valuesArray = formData.values.split(',').map((v) => v.trim()).filter(Boolean);

      if (editingAttribute) {
        const { error } = await supabase
          .from('product_attributes')
          .update({
            name: formData.name,
            type: formData.type,
            values: valuesArray,
          })
          .eq('id', editingAttribute.id);

        if (error) throw error;
        toast.success('Attribute updated successfully');
      } else {
        const { error } = await supabase
          .from('product_attributes')
          .insert({
            name: formData.name,
            type: formData.type,
            values: valuesArray,
          });

        if (error) throw error;
        toast.success('Attribute created successfully');
      }

      setDialogOpen(false);
      setEditingAttribute(null);
      setFormData({ name: '', type: 'size', values: '' });
      loadData();
    } catch (error) {
      console.error('Error saving attribute:', error);
      toast.error('Failed to save attribute');
    }
  };

  const handleDeleteAttribute = async (id: string) => {
    if (!confirm('Are you sure you want to delete this attribute?')) return;

    try {
      const { error } = await supabase
        .from('product_attributes')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Attribute deleted successfully');
      loadData();
    } catch (error) {
      console.error('Error deleting attribute:', error);
      toast.error('Failed to delete attribute');
    }
  };

  const handleEditAttribute = (attribute: ProductAttribute) => {
    setEditingAttribute(attribute);
    setFormData({
      name: attribute.name,
      type: attribute.type,
      values: attribute.values.join(', '),
    });
    setDialogOpen(true);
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
            <h1 className="text-3xl font-bold text-gray-900">Filters & Attributes</h1>
            <p className="text-gray-600 mt-1">
              Manage product attributes like sizes, colors, and styles
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditingAttribute(null);
                  setFormData({ name: '', type: 'size', values: '' });
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Attribute
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingAttribute ? 'Edit Attribute' : 'Add New Attribute'}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="name">Attribute Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Size, Color, Material"
                  />
                </div>

                <div>
                  <Label htmlFor="type">Attribute Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: 'size' | 'color' | 'style' | 'material') => setFormData({ ...formData, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="size">Size</SelectItem>
                      <SelectItem value="color">Color</SelectItem>
                      <SelectItem value="style">Style</SelectItem>
                      <SelectItem value="material">Material</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="values">Values (comma-separated)</Label>
                  <Input
                    id="values"
                    value={formData.values}
                    onChange={(e) => setFormData({ ...formData, values: e.target.value })}
                    placeholder="e.g., XS, S, M, L, XL, XXL"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enter values separated by commas
                  </p>
                </div>

                <Button onClick={handleSaveAttribute} className="w-full">
                  {editingAttribute ? 'Update Attribute' : 'Create Attribute'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Attributes List */}
        <div className="grid gap-4">
          {attributes.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-500">No attributes created yet</p>
                <p className="text-sm text-gray-400 mt-1">
                  Create attributes to enable filtering on your products
                </p>
              </CardContent>
            </Card>
          ) : (
            attributes.map((attribute) => (
              <Card key={attribute.id}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{attribute.name}</CardTitle>
                    <p className="text-sm text-gray-500 capitalize">{attribute.type}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditAttribute(attribute)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteAttribute(attribute.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {attribute.values.map((value, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                      >
                        {value}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Info Card */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">How to Use Attributes</CardTitle>
          </CardHeader>
          <CardContent className="text-blue-800">
            <ul className="list-disc list-inside space-y-2">
              <li>Create attributes like Size, Color, Material, Style</li>
              <li>Define possible values for each attribute (e.g., S, M, L for Size)</li>
              <li>Assign these attributes to products in the Product Management page</li>
              <li>Customers can filter products by these attributes on shop pages</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}