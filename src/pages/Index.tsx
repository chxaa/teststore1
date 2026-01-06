import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import ProductCard from '@/components/ProductCard';
import { supabase, Product, Category, SiteSettings } from '@/lib/supabase';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { ArrowRight } from 'lucide-react';

export default function HomePage() {
  const [products, setProducts] = useState<(Product & { image?: string })[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load site settings
      const { data: settingsData } = await supabase
        .from('site_settings')
        .select('*')
        .single();

      if (settingsData) {
        setSiteSettings(settingsData);
      }

      // Load featured products
      const { data: productsData } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(8);

      if (productsData) {
        // Load images for products
        const productsWithImages = await Promise.all(
          productsData.map(async (product) => {
            const { data: images } = await supabase
              .from('product_images')
              .select('path')
              .eq('product_id', product.id)
              .order('position')
              .limit(1);

            return {
              ...product,
              image: images?.[0]?.path,
            };
          })
        );
        setProducts(productsWithImages);
      }

      // Load categories with images
      const { data: categoriesData } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (categoriesData) {
        setCategories(categoriesData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product: Product & { image?: string }) => {
    addItem({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
    });
    toast.success('Added to cart');
  };

  // Fallback images for categories without uploaded images
  const fallbackCategoryImages: Record<string, string> = {
    electronics: 'https://mgx-backend-cdn.metadl.com/generate/images/433140/2026-01-05/135f767d-6c7e-4895-86c7-63912a4cc3e2.png',
    fashion: 'https://mgx-backend-cdn.metadl.com/generate/images/433140/2026-01-05/de669e43-e31f-48a1-948f-d6fa69244359.png',
    home: 'https://mgx-backend-cdn.metadl.com/generate/images/433140/2026-01-05/08db3cc2-7a0c-45af-bf47-9b287f079b07.png',
  };

  const defaultHeroImage = 'https://mgx-backend-cdn.metadl.com/generate/images/433140/2026-01-05/fed32fb9-b482-495f-8c4b-a4bec0a6936c.png';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section
        className="relative h-[80vh] bg-cover bg-center"
        style={{
          backgroundImage: `url(${siteSettings?.hero_image_url || defaultHeroImage})`,
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-40" />
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl text-white">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              {siteSettings?.hero_title || 'Welcome to MyStore.mu'}
            </h1>
            <p className="text-xl md:text-2xl mb-8">
              {siteSettings?.hero_subtitle || 'Discover quality products at amazing prices'}
            </p>
            <Link to="/products">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
                Shop Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories - Horizontal Scroll */}
      {categories.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold mb-8">Shop by Category</h2>
            <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
              {categories.map((category) => (
                <Link key={category.id} to={`/products?category=${category.slug}`} className="flex-shrink-0">
                  <Card className="overflow-hidden hover:shadow-xl transition-shadow cursor-pointer w-64">
                    <div className="aspect-video bg-gray-100">
                      <img
                        src={category.image_url || fallbackCategoryImages[category.slug] || fallbackCategoryImages.electronics}
                        alt={category.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.error('Category image failed to load:', category.image_url);
                          e.currentTarget.src = fallbackCategoryImages[category.slug] || fallbackCategoryImages.electronics;
                        }}
                      />
                    </div>
                    <CardContent className="p-6 text-center">
                      <h3 className="text-xl font-semibold">{category.name}</h3>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-bold">Featured Products</h2>
            <Link to="/products">
              <Button variant="outline">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="aspect-square bg-gray-200" />
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2" />
                    <div className="h-6 bg-gray-200 rounded w-24" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={() => handleAddToCart(product)}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}