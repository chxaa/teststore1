import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Product } from '@/lib/supabase';

interface ProductCardProps {
  product: Product & { image?: string };
  onAddToCart?: () => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <Link to={`/product/${product.id}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-all hover:scale-[1.02] cursor-pointer">
        <div className="aspect-square bg-gray-100">
          {product.image ? (
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              No Image
            </div>
          )}
        </div>
        <CardContent className="p-3 md:p-4">
          <h3 className="font-semibold text-sm md:text-lg mb-1 md:mb-2 hover:text-blue-600 transition-colors line-clamp-2">
            {product.title}
          </h3>
          <p className="text-lg md:text-2xl font-bold text-blue-600">
            Rs {product.price.toFixed(2)}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}