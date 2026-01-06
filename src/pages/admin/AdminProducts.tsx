import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase, Product, Category, ProductVariation } from '@/lib/supabase';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Upload, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AdminProducts() {
  const [products, setProducts] = useState<(Product & { image?: string })[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    stock: '',
    gender: 'men' as 'men' | 'women' | 'unisex',
    is_active: true,
    categoryIds: [] as string[],
    variations: [] as { type: string; value: string }[],
  });

  const [imageFiles, setImageFiles] = useState<File[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data: categoriesData } = await supabase.from('categories').select('*').order('name');
      if (categoriesData) setCategories(categoriesData);

      const { data: productsData } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (productsData) {
        const productsWithImages = await Promise.all(
          productsData.map(async (product) => {
            const { data: images } = await supabase
              .from('product_images')
              .select('path')
              .eq('product_id', product.id)
              .order('position')
              .limit(1);
            return { ...product, image: images?.[0]?.path };
          })
        );
        setProducts(productsWithImages);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (product: Product) => {
    setEditingProduct(product);

    const { data: productCategories } = await supabase
      .from('product_categories')
      .select('category_id')
      .eq('product_id', product.id);

    const { data: productVariations } = await supabase
      .from('product_variations')
      .select('*')
      .eq('product_id', product.id);

    setFormData({
      title: product.title,
      description: product.description || '',
      price: product.price.toString(),
      stock: product.stock.toString(),
      gender: product.gender || 'men',
      is_active: product.is_active,
      categoryIds: productCategories?.map((pc) => pc.category_id) || [],
      variations: productVariations?.map((v) => ({ type: v.variation_type, value: v.variation_value })) || [],
    });

    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      toast.success('Product deleted');
      loadData();
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Failed to delete product');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      const productData = {
        title: formData.title,
        description: formData.description || null,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        gender: formData.gender,
        is_active: formData.is_active,
      };

      let productId: string;

      if (editingProduct) {
        const { error } = await supabase.from('products').update(productData).eq('id', editingProduct.id);
        if (error) throw error;
        productId = editingProduct.id;
        toast.success('Product updated');
      } else {
        const { data, error } = await supabase.from('products').insert(productData).select().single();
        if (error) throw error;
        productId = data.id;
        toast.success('Product created');
      }

      // Update categories
      await supabase.from('product_categories').delete().eq('product_id', productId);
      if (formData.categoryIds.length > 0) {
        const categoryLinks = formData.categoryIds.map((categoryId) => ({
          product_id: productId,
          category_id: categoryId,
        }));
        await supabase.from('product_categories').insert(categoryLinks);
      }

      // Update variations
      await supabase.from('product_variations').delete().eq('product_id', productId);
      if (formData.variations.length > 0) {
        const variationsData = formData.variations.map((v) => ({
          product_id: productId,
          variation_type: v.type,
          variation_value: v.value,
        }));
        await supabase.from('product_variations').insert(variationsData);
      }

      // Upload images
      if (imageFiles.length > 0) {
        for (let i = 0; i < imageFiles.length; i++) {
          const file = imageFiles[i];
          const fileExt = file.name.split('.').pop();
          const fileName = `${productId}/${Date.now()}-${i}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(fileName, file);

          if (uploadError) throw uploadError;

          const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(fileName);

          await supabase.from('product_images').insert({
            product_id: productId,
            path: urlData.publicUrl,
            position: i,
          });
        }
      }

      setDialogOpen(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error saving product:', error);
      toast.error('Failed to save product');
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      price: '',
      stock: '',
      gender: 'men',
      is_active: true,
      categoryIds: [],
      variations: [],
    });
    setImageFiles([]);
    setEditingProduct(null);
  };

  const addVariation = () => {
    setFormData((prev) => ({
      ...prev,
      variations: [...prev.variations, { type: '', value: '' }],
    }));
  };

  const removeVariation = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      variations: prev.variations.filter((_, i) => i !== index),
    }));
  };

  const updateVariation = (index: number, field: 'type' | 'value', value: string) => {
    setFormData((prev) => ({
      ...prev,
      variations: prev.variations.map((v, i) => (i === index ? { ...v, [field]: value } : v)),
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Manage Products</h1>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="mr-2 h-4 w-4" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingProduct ? 'Edit Product' : 'Add Product'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Product Title *</Label>
                  <Input
                    id="title"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price">Price (Rs) *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="stock">Stock *</Label>
                    <Input
                      id="stock"
                      type="number"
                      required
                      value={formData.stock}
                      onChange={(e) => setFormData((prev) => ({ ...prev, stock: e.target.value }))}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="gender">Gender Section *</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value: 'men' | 'women' | 'unisex') =>
                      setFormData((prev) => ({ ...prev, gender: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender section" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="men">Men</SelectItem>
                      <SelectItem value="women">Women</SelectItem>
                      <SelectItem value="unisex">Unisex (Both)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Categories</Label>
                  <Select
                    value={formData.categoryIds[0] || ''}
                    onValueChange={(value) => {
                      const newIds = formData.categoryIds.includes(value)
                        ? formData.categoryIds.filter((id) => id !== value)
                        : [...formData.categoryIds, value];
                      setFormData((prev) => ({ ...prev, categoryIds: newIds }));
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select categories" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.categoryIds.map((id) => {
                      const cat = categories.find((c) => c.id === id);
                      return (
                        <Badge key={id} variant="secondary">
                          {cat?.name}
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                categoryIds: prev.categoryIds.filter((cid) => cid !== id),
                              }))
                            }
                            className="ml-1"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <Label>Variations (Optional)</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addVariation}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add Variation
                    </Button>
                  </div>
                  {formData.variations.map((variation, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <Input
                        placeholder="Type (e.g., Color)"
                        value={variation.type}
                        onChange={(e) => updateVariation(index, 'type', e.target.value)}
                      />
                      <Input
                        placeholder="Value (e.g., Red)"
                        value={variation.value}
                        onChange={(e) => updateVariation(index, 'value', e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeVariation(index)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div>
                  <Label htmlFor="images">Product Images</Label>
                  <Input
                    id="images"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => setImageFiles(Array.from(e.target.files || []))}
                  />
                  {imageFiles.length > 0 && (
                    <p className="text-sm text-gray-600 mt-1">{imageFiles.length} file(s) selected</p>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData((prev) => ({ ...prev, is_active: e.target.checked }))}
                    className="rounded"
                  />
                  <Label htmlFor="is_active">Active (visible to customers)</Label>
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={uploading}>
                    {uploading ? 'Saving...' : editingProduct ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <Card key={product.id}>
                <div className="aspect-square bg-gray-100">
                  {product.image ? (
                    <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">No Image</div>
                  )}
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-2">{product.title}</h3>
                  <p className="text-xl font-bold text-blue-600 mb-2">Rs {product.price.toFixed(2)}</p>
                  <p className="text-sm text-gray-600 mb-2">Stock: {product.stock}</p>
                  <div className="flex gap-2 mb-3">
                    <Badge variant={product.is_active ? 'default' : 'secondary'}>
                      {product.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                    <Badge variant="outline">
                      {product.gender === 'men' ? 'Men' : product.gender === 'women' ? 'Women' : 'Unisex'}
                    </Badge>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(product)}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(product.id)}>
                      <Trash2 className="h-4 w-4 mr-1 text-red-500" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}