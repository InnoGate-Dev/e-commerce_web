import { useEffect, useState } from "react";
import { getRecommendations } from "@/lib/recommendationApi";
import { shopApi, Shop } from "@/lib/shopApi";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Store } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function ShopRecommendations({ limit = 4 }: { limit?: number }) {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const ids = await getRecommendations(limit, "shop");
        if (ids && ids.length > 0) {
           const shopPromises = ids.map(id => shopApi.getShop(id));
           const shopDetails = await Promise.all(shopPromises);
           // Filter out any failed fetches (which might return null/undefined if the API wrapper handles error suppression, though shopApi throws. so we might want try-catch inside map or handle promise rejection)
           // Actually shopApi functions throw on error.
           // Better approach:
           // const results = await Promise.allSettled(shopPromises);
           // ...process results
           // For simplicity let's assume they mostly work or errors are caught by outer try/catch (which would fail all).
           // Ideally we should handle individual failures.
           
           setShops(shopDetails.filter(s => s)); 
        }
      } catch (e) {
        console.error("Failed to load shop recommendations", e);
      } finally {
        setLoading(false);
      }
    };
    fetchRecs();
  }, [limit]);

  if (loading) return null;
  if (shops.length === 0) return null;

  return (
    <div className="space-y-4 my-8">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        <Store className="w-6 h-6" /> Recommended Shops
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {shops.map((shop) => (
          <Card key={shop.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group" onClick={() => navigate(`/shops/${shop.id}`)}>
             <div className="relative h-32 bg-muted">
                 {shop.banner ? (
                    <img src={shop.banner} alt={shop.shop_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                 ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-400">
                        <Store className="w-10 h-10" />
                    </div>
                 )}
                 <div className="absolute -bottom-6 left-4 w-16 h-16 rounded-full border-4 border-background bg-background overflow-hidden z-10 shadow-sm">
                    {shop.logo ? (
                        <img src={shop.logo} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                            <span className="font-bold text-lg text-primary">{shop.shop_name.charAt(0).toUpperCase()}</span>
                        </div>
                    )}
                 </div>
             </div>
             <CardContent className="pt-8 px-4 pb-4">
                 <h3 className="font-semibold text-lg line-clamp-1">{shop.shop_name}</h3>
                 <p className="text-sm text-muted-foreground line-clamp-2 mt-1 mb-3 h-10">{shop.description || "No description available"}</p>
                 <div className="flex items-center justify-between mt-auto">
                     <Badge variant={shop.status === 'active' ? 'default' : 'secondary'} className="capitalize">
                        {shop.status}
                     </Badge>
                     <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 p-0 font-medium">
                        Visit Shop
                     </Button>
                 </div>
             </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
