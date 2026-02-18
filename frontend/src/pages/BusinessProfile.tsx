import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { shopApi, Shop } from "@/lib/shopApi";
import { productApi, Product } from "@/lib/productApi";
import { Loader2, MapPin, Mail, Calendar, Package, Star, Share2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import LazyImage from "@/components/ui/LazyImage";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

export default function BusinessProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    if (id) {
      fetchShopData(id);
    }
  }, [id]);

  const fetchShopData = async (shopId: string) => {
    try {
      setLoading(true);
      const [shopData, productsData] = await Promise.all([
        shopApi.getShop(shopId),
        productApi.getProducts({ shop_id: shopId, limit: 100 })
      ]);
      setShop(shopData);
      setProducts(productsData.products);
    } catch (error) {
      console.error("Failed to fetch shop data:", error);
      toast.error("Failed to load business profile");
    } finally {
      setLoading(false);
    }
  };

  const categories = ["all", ...new Set(products.map(p => p.category_name || "General"))];

  const filteredProducts = activeTab === "all" 
    ? products 
    : products.filter(p => (p.category_name || "General") === activeTab);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <h1 className="text-2xl font-bold">Business Not Found</h1>
        <Button onClick={() => navigate("/business")}>Back to Directory</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Cover Image */}
      <div className="h-64 md:h-80 w-full relative">
        <LazyImage
          src={shop.banner || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200"}
          alt={`${shop.shop_name} Banner`}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
      </div>

      <div className="container mx-auto px-4 -mt-20 relative z-10">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          {/* Profile Card */}
          <div className="w-full md:w-1/3 lg:w-1/4">
            <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-center text-center border border-gray-100">
              <div className="w-32 h-32 rounded-full border-4 border-white shadow-md overflow-hidden mb-4 bg-gray-100">
                <LazyImage
                  src={shop.logo || "https://images.unsplash.com/photo-1472851292836-9d47872552f8?auto=format&fit=crop&q=80&w=200"}
                  alt={shop.shop_name}
                  className="w-full h-full object-cover"
                />
              </div>
              
              <h1 className="text-2xl font-bold text-gray-900 mb-1">{shop.shop_name}</h1>
              <div className="flex items-center gap-1 text-blue-600 mb-4 bg-blue-50 px-2 py-1 rounded-full text-xs font-medium">
                <Star className="w-3 h-3 fill-current" />
                <span>Verified Seller</span>
              </div>

              <div className="w-full space-y-3 text-left">
                {shop.description && (
                  <p className="text-gray-600 text-sm">{shop.description}</p>
                )}
                
                <div className="pt-4 border-t border-gray-100 space-y-2">
                  <div className="flex items-center text-gray-500 text-sm">
                    <MapPin className="w-4 h-4 mr-2" />
                    <span>Location unavailable</span> {/* Placeholder */}
                  </div>
                  <div className="flex items-center text-gray-500 text-sm">
                    <Mail className="w-4 h-4 mr-2" />
                    <span>{shop.seller_email || "Email hidden"}</span>
                  </div>
                  <div className="flex items-center text-gray-500 text-sm">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>Joined {formatDate(shop.created_at)}</span>
                  </div>
                  <div className="flex items-center text-gray-500 text-sm">
                    <Package className="w-4 h-4 mr-2" />
                    <span>{products.length} Products</span>
                  </div>
                </div>

                <div className="pt-4 flex gap-2">
                   <Button className="flex-1" onClick={() => toast.success("Followed!")}>Follow</Button>
                   <Button variant="outline" size="icon">
                     <Share2 className="w-4 h-4" />
                   </Button>
                   <Button variant="outline" size="icon">
                     <MessageCircle className="w-4 h-4" />
                   </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 w-full">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 min-h-[500px]">
              <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold">Products</h2>
                </div>
                
                <TabsList className="mb-6 w-full justify-start overflow-x-auto h-auto p-1 bg-gray-100/50">
                  {categories.map((cat) => (
                    <TabsTrigger 
                      key={cat} 
                      value={cat}
                      className="capitalize"
                    >
                      {cat}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <TabsContent value={activeTab} className="mt-0">
                  {filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredProducts.map((product) => (
                        <Card 
                          key={product.id} 
                          className="overflow-hidden hover:shadow-md transition-all cursor-pointer group border-gray-200"
                          onClick={() => navigate(`/product/${product.id}`)}
                        >
                          <div className="relative aspect-square overflow-hidden bg-gray-100">
                            <LazyImage
                              src={product.images?.[0] || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop"}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            {product.stock_quantity <= 0 && (
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                <span className="text-white font-bold bg-red-500 px-3 py-1 rounded-full text-sm">Out of Stock</span>
                              </div>
                            )}
                          </div>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-1">
                              <div>
                                <h3 className="font-medium text-gray-900 line-clamp-1">{product.name}</h3>
                                <p className="text-sm text-gray-500 capitalize">{product.category_name || "General"}</p>
                              </div>
                            </div>
                            <div className="mt-2 flex items-center justify-between">
                              <span className="font-bold text-lg">LKR {product.retail_price}</span>
                              <Button size="sm" variant="secondary" className="h-8 w-8 p-0 rounded-full">
                                <Share2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-20 text-gray-500">
                      <Package className="w-12 h-12 mx-auto mb-3 opacity-20" />
                      <p>No products found in this category</p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
