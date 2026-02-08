import { useEffect, useState } from "react";
import { getRecommendations } from "@/lib/recommendationApi";
import { productApi } from "@/lib/productApi";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart } from "lucide-react";

export function RecommendationList({ limit = 4 }: { limit?: number }) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const ids = await getRecommendations(limit, "product");
        if (ids && ids.length > 0) {
           const productPromises = ids.map((id: string) => productApi.getProduct(id));
           const productDetails = await Promise.all(productPromises);
           setProducts(productDetails.filter(p => p !== null));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchRecs();
  }, [limit]);

  if (loading) return <div>Loading recommendations...</div>;
  if (products.length === 0) return null;

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Recommended for You</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
             <div className="relative aspect-square">
                 <img 
                    src={product.images && product.images.length > 0 ? product.images[0] : "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop"} 
                    alt={product.name}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                 />
                 {product.discount > 0 && (
                    <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-600">
                        -{product.discount}%
                    </Badge>
                 )}
             </div>
             <CardContent className="p-4">
                 <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">{product.name}</h3>
                 <p className="text-sm text-muted-foreground line-clamp-2 mt-1 mb-2">{product.description}</p>
                 <div className="flex items-center gap-1 mb-2">
                     <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                     <span className="text-sm font-medium">{product.rating || "New"}</span>
                     <span className="text-xs text-muted-foreground">({product.reviews_count || 0})</span>
                 </div>
                 <div className="flex items-baseline gap-2">
                     <span className="text-xl font-bold">${product.price}</span>
                     {product.original_price > product.price && (
                         <span className="text-sm text-muted-foreground line-through">${product.original_price}</span>
                     )}
                 </div>
             </CardContent>
             <CardFooter className="p-4 pt-0">
                 <Button className="w-full gap-2 group-hover:bg-primary/90">
                     <ShoppingCart className="w-4 h-4" />
                     Add to Cart
                 </Button>
             </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
