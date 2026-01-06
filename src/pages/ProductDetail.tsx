import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { supabase, Product, ProductImage, ProductVariation } from '@/lib/supabase';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { Minus, Plus, ShoppingCart, ArrowLeft } from 'lucide-react';
import StarRating from '@/components/StarRating';
import ReviewForm from '@/components/ReviewForm';
import ReviewList from '@/components/ReviewList';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [variations, setVariations] = useState<ProductVariation[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariations, setSelectedVariations] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [refreshReviews, setRefreshReviews] = useState(0);
  const { addItem } = useCart();

  useEffect(() => {
    if (id) {
      loadProduct();
      loadReviewStats();
    }
  }, [id]);

  const loadProduct = async () => {
    try {
      const { data: productData } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .eq('is_active', true)
        .single();

      if (productData) {
        setProduct(productData);

        const { data: imagesData } = await supabase
          .from('product_images')
          .select('*')
          .eq('product_id', id)
          .order('position');

        if (imagesData) {
          setImages(imagesData);
        }

        const { data: variationsData } = await supabase
          .from('product_variations')
          .select('*')
          .eq('product_id', id);

        if (variationsData) {
          setVariations(variationsData);
        }
      }
    } catch (error) {
      console.error('Error loading product:', error);
      toast.error('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const loadReviewStats = async () => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('rating')
        .eq('product_id', id);

      if (error) throw error;

      if (data && data.length > 0) {
        const total = data.reduce((sum, review) => sum + review.rating, 0);
        setAverageRating(total / data.length);
        setReviewCount(data.length);
      }
    } catch (error) {
      console.error('Error loading review stats:', error);
    }
  };

  const handleReviewSubmitted = () => {
    loadReviewStats();
    setRefreshReviews(prev => prev + 1);
  };

  const variationTypes = [...new Set(variations.map((v) => v.variation_type))];

  const getVariationValues = (type: string) => {
    return variations.filter((v) => v.variation_type === type).map((v) => v.variation_value);
  };

  const handleAddToCart = () => {
    if (!product) return;

    // Check if all variation types are selected
    const missingVariations = variationTypes.filter((type) => !selectedVariations[type]);
    if (missingVariations.length > 0) {
      toast.error(`Please select: ${missingVariations.join(', ')}`);
      return;
    }

    addItem({
      id: product.id,
      title: product.title,
      price: product.price,
      quantity,
      image: images[0]?.path,
      variations: Object.keys(selectedVariations).length > 0 ? selectedVariations : undefined,
    });

    toast.success('Added to cart');
    setQuantity(1);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Product not found</h1>
        <Link to="/products">
          <Button>Back to Products</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <Link to="/products">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
        </Link>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Images */}
          <div>
            <Card className="overflow-hidden mb-4">
              <div className="aspect-square bg-gray-100">
                {images.length > 0 ? (
                  <img
                    src={images[selectedImage]?.path}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">
                    No Image
                  </div>
                )}
              </div>
            </Card>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImage === index ? 'border-blue-600' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image.path}
                      alt={`${product.title} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-3xl font-bold mb-4">{product.title}</h1>
            
            {/* Rating Display */}
            {reviewCount > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <StarRating rating={averageRating} showNumber />
                <span className="text-sm text-gray-600">({reviewCount} reviews)</span>
              </div>
            )}

            <div className="flex items-center gap-4 mb-6">
              <p className="text-4xl font-bold text-blue-600">Rs {product.price.toFixed(2)}</p>
              {product.stock > 0 ? (
                <Badge variant="outline" className="text-green-600 border-green-600">
                  In Stock ({product.stock})
                </Badge>
              ) : (
                <Badge variant="outline" className="text-red-600 border-red-600">
                  Out of Stock
                </Badge>
              )}
            </div>

            {product.description && (
              <Card className="mb-6">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{product.description}</p>
                </CardContent>
              </Card>
            )}

            {/* Variations */}
            {variationTypes.length > 0 && (
              <Card className="mb-6">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-4">Options</h3>
                  <div className="space-y-4">
                    {variationTypes.map((type) => (
                      <div key={type}>
                        <label className="block text-sm font-medium mb-2">{type}</label>
                        <Select
                          value={selectedVariations[type] || ''}
                          onValueChange={(value) =>
                            setSelectedVariations((prev) => ({ ...prev, [type]: value }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={`Select ${type}`} />
                          </SelectTrigger>
                          <SelectContent>
                            {getVariationValues(type).map((value) => (
                              <SelectItem key={value} value={value}>
                                {value}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quantity & Add to Cart */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <label className="font-medium">Quantity:</label>
                  <div className="flex items-center border rounded-md">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="px-4 py-2 min-w-[60px] text-center">{quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      disabled={quantity >= product.stock}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Add to Cart
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Reviews Section */}
        <Separator className="my-8" />
        
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>
            <ReviewList productId={id!} refreshTrigger={refreshReviews} />
          </div>
          
          <div>
            <h2 className="text-2xl font-bold mb-6">Leave a Review</h2>
            <ReviewForm productId={id!} onReviewSubmitted={handleReviewSubmitted} />
          </div>
        </div>
      </div>
    </div>
  );
}