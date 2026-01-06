import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase, Product, Category } from '@/lib/supabase';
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
import { Save, Download, Plus, Trash2, FileText } from 'lucide-react';

interface SEOData {
  page_type: string;
  meta_title: string;
  meta_description: string;
  slug: string;
  og_image: string;
  keywords: string;
}

interface Redirect {
  id: string;
  from_url: string;
  to_url: string;
  type: '301' | '302';
  created_at: string;
}

export default function AdminSEO() {
  const [seoData, setSeoData] = useState<SEOData>({
    page_type: 'homepage',
    meta_title: '',
    meta_description: '',
    slug: '',
    og_image: '',
    keywords: '',
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [redirects, setRedirects] = useState<Redirect[]>([]);
  const [robotsTxt, setRobotsTxt] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const [newRedirect, setNewRedirect] = useState({
    from_url: '',
    to_url: '',
    type: '301' as '301' | '302',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsRes, categoriesRes, settingsRes] = await Promise.all([
        supabase.from('products').select('id, name, slug').order('name'),
        supabase.from('categories').select('id, name, slug').order('name'),
        supabase.from('site_settings').select('*').single(),
      ]);

      if (productsRes.data) setProducts(productsRes.data);
      if (categoriesRes.data) setCategories(categoriesRes.data);
      if (settingsRes.data) {
        setRobotsTxt(
          settingsRes.data.robots_txt ||
            'User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: https://mystore.mu/sitemap.xml'
        );
      }

      // Load redirects (mock data for now)
      setRedirects([]);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load SEO data');
    } finally {
      setLoading(false);
    }
  };

  const loadPageSEO = async (pageType: string, id?: string) => {
    try {
      let data = null;

      if (pageType === 'homepage' || pageType === 'men' || pageType === 'women') {
        const { data: settings } = await supabase.from('site_settings').select('*').single();
        if (settings) {
          data = {
            meta_title: settings[`${pageType}_meta_title`] || '',
            meta_description: settings[`${pageType}_meta_description`] || '',
            slug: pageType === 'homepage' ? '/' : `/${pageType}`,
            og_image: settings[`${pageType}_og_image`] || '',
            keywords: settings[`${pageType}_keywords`] || '',
          };
        }
      } else if (pageType === 'product' && id) {
        const { data: product } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();
        if (product) {
          data = {
            meta_title: product.meta_title || product.name,
            meta_description: product.meta_description || product.description,
            slug: product.slug || '',
            og_image: product.image_url || '',
            keywords: product.meta_keywords || '',
          };
        }
      } else if (pageType === 'category' && id) {
        const { data: category } = await supabase
          .from('categories')
          .select('*')
          .eq('id', id)
          .single();
        if (category) {
          data = {
            meta_title: category.meta_title || category.name,
            meta_description: category.meta_description || category.description,
            slug: category.slug || '',
            og_image: category.image_url || '',
            keywords: category.meta_keywords || '',
          };
        }
      }

      if (data) {
        setSeoData({
          page_type: pageType,
          ...data,
        });
      }
    } catch (error) {
      console.error('Error loading page SEO:', error);
    }
  };

  const handleSaveSEO = async () => {
    setSaving(true);
    try {
      if (
        seoData.page_type === 'homepage' ||
        seoData.page_type === 'men' ||
        seoData.page_type === 'women'
      ) {
        const { error } = await supabase
          .from('site_settings')
          .update({
            [`${seoData.page_type}_meta_title`]: seoData.meta_title,
            [`${seoData.page_type}_meta_description`]: seoData.meta_description,
            [`${seoData.page_type}_og_image`]: seoData.og_image,
            [`${seoData.page_type}_keywords`]: seoData.keywords,
            updated_at: new Date().toISOString(),
          })
          .eq('id', '1');

        if (error) throw error;
      } else if (seoData.page_type === 'product' && selectedProduct) {
        const { error } = await supabase
          .from('products')
          .update({
            meta_title: seoData.meta_title,
            meta_description: seoData.meta_description,
            slug: seoData.slug,
            meta_keywords: seoData.keywords,
          })
          .eq('id', selectedProduct);

        if (error) throw error;
      } else if (seoData.page_type === 'category' && selectedCategory) {
        const { error } = await supabase
          .from('categories')
          .update({
            meta_title: seoData.meta_title,
            meta_description: seoData.meta_description,
            slug: seoData.slug,
            meta_keywords: seoData.keywords,
          })
          .eq('id', selectedCategory);

        if (error) throw error;
      }

      toast.success('SEO settings saved successfully');
    } catch (error) {
      console.error('Error saving SEO:', error);
      toast.error('Failed to save SEO settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRobotsTxt = async () => {
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({
          robots_txt: robotsTxt,
          updated_at: new Date().toISOString(),
        })
        .eq('id', '1');

      if (error) throw error;
      toast.success('Robots.txt saved successfully');
    } catch (error) {
      console.error('Error saving robots.txt:', error);
      toast.error('Failed to save robots.txt');
    }
  };

  const generateSitemap = () => {
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://mystore.mu/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://mystore.mu/men</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://mystore.mu/women</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  ${products
    .map(
      (p) => `  <url>
    <loc>https://mystore.mu/product/${p.slug || p.id}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
    )
    .join('\n')}
  ${categories
    .map(
      (c) => `  <url>
    <loc>https://mystore.mu/category/${c.slug || c.id}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`
    )
    .join('\n')}
</urlset>`;

    const blob = new Blob([sitemap], { type: 'application/xml' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    a.click();
    toast.success('Sitemap generated and downloaded');
  };

  const handleAddRedirect = () => {
    if (!newRedirect.from_url || !newRedirect.to_url) {
      toast.error('Both URLs are required');
      return;
    }

    const redirect: Redirect = {
      id: Date.now().toString(),
      from_url: newRedirect.from_url,
      to_url: newRedirect.to_url,
      type: newRedirect.type,
      created_at: new Date().toISOString(),
    };

    setRedirects([...redirects, redirect]);
    setNewRedirect({ from_url: '', to_url: '', type: '301' });
    toast.success('Redirect added');
  };

  const handleDeleteRedirect = (id: string) => {
    setRedirects(redirects.filter((r) => r.id !== id));
    toast.success('Redirect deleted');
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
            <h1 className="text-3xl font-bold text-gray-900">SEO Manager</h1>
            <p className="text-gray-600 mt-1">
              Optimize your site for search engines and social sharing
            </p>
          </div>
          <Button onClick={handleSaveSEO} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save SEO Settings'}
          </Button>
        </div>

        <Tabs defaultValue="pages" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-4">
            <TabsTrigger value="pages">Pages</TabsTrigger>
            <TabsTrigger value="sitemap">Sitemap</TabsTrigger>
            <TabsTrigger value="robots">Robots.txt</TabsTrigger>
            <TabsTrigger value="redirects">Redirects</TabsTrigger>
          </TabsList>

          {/* Pages Tab */}
          <TabsContent value="pages" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Select Page Type</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Page Type</Label>
                    <Select
                      value={seoData.page_type}
                      onValueChange={(value) => {
                        setSeoData({ ...seoData, page_type: value });
                        loadPageSEO(value);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="homepage">Homepage</SelectItem>
                        <SelectItem value="men">Men&apos;s Shop</SelectItem>
                        <SelectItem value="women">Women&apos;s Shop</SelectItem>
                        <SelectItem value="product">Product Page</SelectItem>
                        <SelectItem value="category">Category Page</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {seoData.page_type === 'product' && (
                    <div>
                      <Label>Select Product</Label>
                      <Select
                        value={selectedProduct}
                        onValueChange={(value) => {
                          setSelectedProduct(value);
                          loadPageSEO('product', value);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a product" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {seoData.page_type === 'category' && (
                    <div>
                      <Label>Select Category</Label>
                      <Select
                        value={selectedCategory}
                        onValueChange={(value) => {
                          setSelectedCategory(value);
                          loadPageSEO('category', value);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>SEO Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="meta-title">Meta Title</Label>
                  <Input
                    id="meta-title"
                    value={seoData.meta_title}
                    onChange={(e) => setSeoData({ ...seoData, meta_title: e.target.value })}
                    placeholder="Enter page title (50-60 characters)"
                    maxLength={60}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {seoData.meta_title.length}/60 characters
                  </p>
                </div>

                <div>
                  <Label htmlFor="meta-description">Meta Description</Label>
                  <Textarea
                    id="meta-description"
                    value={seoData.meta_description}
                    onChange={(e) =>
                      setSeoData({ ...seoData, meta_description: e.target.value })
                    }
                    placeholder="Enter page description (150-160 characters)"
                    rows={3}
                    maxLength={160}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {seoData.meta_description.length}/160 characters
                  </p>
                </div>

                <div>
                  <Label htmlFor="slug">URL Slug</Label>
                  <Input
                    id="slug"
                    value={seoData.slug}
                    onChange={(e) => setSeoData({ ...seoData, slug: e.target.value })}
                    placeholder="/page-url"
                  />
                </div>

                <div>
                  <Label htmlFor="keywords">Keywords (comma-separated)</Label>
                  <Input
                    id="keywords"
                    value={seoData.keywords}
                    onChange={(e) => setSeoData({ ...seoData, keywords: e.target.value })}
                    placeholder="fashion, clothing, apparel"
                  />
                </div>

                <div>
                  <Label htmlFor="og-image">Open Graph Image URL</Label>
                  <Input
                    id="og-image"
                    value={seoData.og_image}
                    onChange={(e) => setSeoData({ ...seoData, og_image: e.target.value })}
                    placeholder="/images/SEOImage.jpg"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Social Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Social Sharing Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Facebook Preview */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Facebook</p>
                  <div className="border rounded-lg overflow-hidden">
                    {seoData.og_image && (
                      <img
                        src={seoData.og_image}
                        alt="OG Preview"
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="p-4 bg-gray-50">
                      <p className="text-xs text-gray-500 uppercase">mystore.mu</p>
                      <p className="font-semibold text-gray-900 mt-1">
                        {seoData.meta_title || 'Page Title'}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        {seoData.meta_description || 'Page description will appear here'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Twitter Preview */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Twitter</p>
                  <div className="border rounded-lg overflow-hidden">
                    {seoData.og_image && (
                      <img
                        src={seoData.og_image}
                        alt="Twitter Preview"
                        className="w-full h-64 object-cover"
                      />
                    )}
                    <div className="p-4">
                      <p className="font-semibold text-gray-900">
                        {seoData.meta_title || 'Page Title'}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        {seoData.meta_description || 'Page description will appear here'}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">mystore.mu</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sitemap Tab */}
          <TabsContent value="sitemap" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>XML Sitemap</CardTitle>
                <p className="text-sm text-gray-500">
                  Generate and download your sitemap for search engines
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-gray-50 border rounded-lg p-6 text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-700 mb-2">
                    Your sitemap includes {products.length + categories.length + 3} URLs
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    Homepage, Men, Women, {products.length} products, {categories.length}{' '}
                    categories
                  </p>
                  <Button onClick={generateSitemap}>
                    <Download className="h-4 w-4 mr-2" />
                    Generate & Download Sitemap
                  </Button>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-900 font-medium mb-2">
                    Submit to Search Engines
                  </p>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Google Search Console: https://search.google.com/search-console</li>
                    <li>• Bing Webmaster Tools: https://www.bing.com/webmasters</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Robots.txt Tab */}
          <TabsContent value="robots" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Robots.txt</CardTitle>
                <p className="text-sm text-gray-500">
                  Control which pages search engines can crawl
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Textarea
                    value={robotsTxt}
                    onChange={(e) => setRobotsTxt(e.target.value)}
                    rows={12}
                    className="font-mono text-sm"
                  />
                </div>
                <Button onClick={handleSaveRobotsTxt}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Robots.txt
                </Button>

                <div className="bg-gray-50 border rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Common Directives:</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>
                      <code className="bg-gray-200 px-2 py-1 rounded">User-agent: *</code> - All
                      bots
                    </li>
                    <li>
                      <code className="bg-gray-200 px-2 py-1 rounded">Allow: /</code> - Allow all
                      pages
                    </li>
                    <li>
                      <code className="bg-gray-200 px-2 py-1 rounded">Disallow: /admin</code> -
                      Block admin pages
                    </li>
                    <li>
                      <code className="bg-gray-200 px-2 py-1 rounded">
                        Sitemap: https://mystore.mu/sitemap.xml
                      </code>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Redirects Tab */}
          <TabsContent value="redirects" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>URL Redirects</CardTitle>
                <p className="text-sm text-gray-500">
                  Manage 301 and 302 redirects for old URLs
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>From URL</Label>
                    <Input
                      value={newRedirect.from_url}
                      onChange={(e) =>
                        setNewRedirect({ ...newRedirect, from_url: e.target.value })
                      }
                      placeholder="/old-page"
                    />
                  </div>
                  <div>
                    <Label>To URL</Label>
                    <Input
                      value={newRedirect.to_url}
                      onChange={(e) => setNewRedirect({ ...newRedirect, to_url: e.target.value })}
                      placeholder="/new-page"
                    />
                  </div>
                  <div>
                    <Label>Type</Label>
                    <div className="flex space-x-2">
                      <Select
                        value={newRedirect.type}
                        onValueChange={(value: '301' | '302') =>
                          setNewRedirect({ ...newRedirect, type: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="301">301 Permanent</SelectItem>
                          <SelectItem value="302">302 Temporary</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button onClick={handleAddRedirect}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {redirects.length > 0 ? (
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            From
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            To
                          </th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                            Type
                          </th>
                          <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {redirects.map((redirect) => (
                          <tr key={redirect.id} className="border-t">
                            <td className="py-3 px-4 text-sm">{redirect.from_url}</td>
                            <td className="py-3 px-4 text-sm">{redirect.to_url}</td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                                {redirect.type}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteRedirect(redirect.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 border rounded-lg">
                    <p className="text-gray-500">No redirects configured</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}