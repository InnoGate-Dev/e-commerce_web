import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { productApi, Product } from "@/lib/productApi";
import { cartApi } from "@/lib/cartApi";
import { triggerCartUpdate } from "@/lib/cartEvents";
import { toast } from "@/components/ui/sonner";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

interface RecommendationListProps {
  limit?: number;
  currentProductId?: string;
}

const StarRatingSmall = ({ rate, count }: { rate: number; count: number }) => {
  const full = Math.floor(rate);
  const empty = 5 - full;
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: full }).map((_, i) => (
        <Star key={`f${i}`} className="w-3.5 h-3.5 fill-orange-400 stroke-orange-400" />
      ))}
      {Array.from({ length: empty }).map((_, i) => (
        <Star key={`e${i}`} className="w-3.5 h-3.5 fill-gray-200 stroke-gray-300" />
      ))}
      <span className="text-xs text-gray-500 ml-0.5">({count})</span>
    </div>
  );
};

export function RecommendationList({ limit = 6, currentProductId }: RecommendationListProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const response = await productApi.getProducts({ limit: limit + 1 });
        if (response?.products) {
          const filtered = currentProductId
            ? response.products.filter((p) => p.id !== currentProductId)
            : response.products;
          setProducts(filtered.slice(0, limit));
        }
      } catch (e) {
        console.error("Failed to fetch recommendations:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchRecs();
  }, [limit, currentProductId]);

  const handleAddToCart = async (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    try {
      await cartApi.addToCart(product.id.toString(), 1);
      triggerCartUpdate();
      toast.success(`${product.name} added to cart`);
    } catch {
      toast.error("Failed to add to cart");
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {Array.from({ length: limit }).map((_, i) => (
          <div key={i} className="bg-gray-100 rounded-xl animate-pulse aspect-[3/4]" />
        ))}
      </div>
    );
  }

  if (products.length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {products.map((product) => {
        const isBestSeller = (product.review_count ?? 0) >= 3;
        const inStock = product.stock_quantity > 0;
        const image =
          product.images && product.images.length > 0
            ? product.images[0]
            : "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop";

        return (
          <div
            key={product.id}
            className="group bg-white rounded-xl border border-gray-200 hover:border-orange-300 hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col overflow-hidden"
            onClick={() => navigate(`/product/${product.id}`, { state: { product } })}
          >
            {/* Product Image */}
            <div className="relative aspect-square bg-gray-50 overflow-hidden">
              <img
                src={image}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {isBestSeller && (
                <span className="absolute top-2 left-2 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-sm leading-tight shadow">
                  #1<br />Best<br />Seller
                </span>
              )}
              {!inStock && (
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <span className="text-white text-xs font-bold bg-red-500 px-2 py-0.5 rounded">
                    Out of Stock
                  </span>
                </div>
              )}
            </div>

            {/* Card Body */}
            <div className="flex flex-col flex-1 p-3 gap-2">
              {/* Title */}
              <h3 className="text-sm font-medium text-gray-900 line-clamp-2 leading-snug group-hover:text-orange-600 transition-colors">
                {product.name}
              </h3>

              {/* Stars */}
              <StarRatingSmall
                rate={product.average_rating ?? 0}
                count={product.review_count ?? 0}
              />

              {/* Price */}
              <div className="mt-auto">
                <div className="flex items-baseline gap-1">
                  <span className="text-xs text-gray-400">LKR</span>
                  <span className="text-lg font-bold text-gray-900">
                    {product.retail_price?.toLocaleString()}
                  </span>
                </div>
                {product.min_order_qty > 1 && (
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    Min. {product.min_order_qty} pcs
                  </p>
                )}
              </div>

              {/* Add to Cart Button */}
              <button
                onClick={(e) => handleAddToCart(e, product)}
                disabled={!inStock}
                className={cn(
                  "w-full text-sm font-semibold py-1.5 rounded-full border transition-all mt-1",
                  inStock
                    ? "bg-yellow-400 hover:bg-yellow-500 border-yellow-400 hover:border-yellow-500 text-gray-900 shadow-sm"
                    : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                )}
              >
                {inStock ? "Add to Cart" : "Unavailable"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
