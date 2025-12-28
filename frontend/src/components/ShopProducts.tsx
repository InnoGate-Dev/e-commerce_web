import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Edit, Trash2, Package } from "lucide-react";
import { toast } from "sonner";
import { Shop } from "@/lib/shopApi";
import CreateProductModal from "@/components/seller/CreateProductModal";
import { useAuth } from "@/contexts/AuthContext";



interface Product {
  id: string;
  shop_id: string;
  seller_id: string;
  name: string;
  category_id?: number;
  retail_price?: number;
  wholesale_price?: number;
  min_order_qty: number;
  description?: string;
  images: string[];
  created_at: string;
  updated_at: string;
  category_name?: string;
}

interface ShopProductsProps {
  shop: Shop;
  onBack: () => void;
}

export default function ShopProducts({ shop, onBack }: ShopProductsProps) {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const apiUrl = `${import.meta.env.VITE_API_URL}/shops/${shop.id}/products`;
      console.log("=== FETCHING SHOP PRODUCTS ===");
      console.log("API URL:", apiUrl);
      console.log("Shop ID:", shop.id);
      console.log("Token:", token ? "Present" : "Missing");
      
      const response = await axios.get(apiUrl, {
        params: { page: 1, limit: 100 },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log("Response status:", response.status);
      console.log("Response data:", response.data);
      
      // Handle wrapped response structure: {success: true, data: {products: [...], total: X}}
      const responseData = response.data.data || response.data;
      console.log("Unwrapped data:", responseData);
      console.log("Products array:", responseData.products);
      console.log("Products count:", responseData.products?.length || 0);
      
      setProducts(responseData.products || []);
    } catch (error) {
      console.error("=== PRODUCTS FETCH ERROR ===");
      console.error("Error object:", error);
      if (axios.isAxiosError(error)) {
        console.error("Status:", error.response?.status);
        console.error("Response data:", error.response?.data);
        console.error("Request URL:", error.config?.url);
      }
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [shop.id]);

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/products/${productId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success("Product deleted successfully");
      fetchProducts();
    } catch (error) {
      console.error("Failed to delete product:", error);
      toast.error("Failed to delete product");
    }
  };

  const handleProductAdded = () => {
    setIsAddModalOpen(false);
    fetchProducts();
  };

  const formatPrice = (price?: number) => {
    if (!price) return "N/A";
    return `$${price.toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">{shop.shop_name}</h2>
            <p className="text-muted-foreground">
              Manage products for this shop
            </p>
          </div>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {products.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-12">
            <Package className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No products yet</h3>
            <p className="text-muted-foreground mb-4 text-center">
              Add your first product to start selling in this shop
            </p>
            <Button onClick={() => setIsAddModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Product
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card key={product.id} className="overflow-hidden">
              {product.images && product.images.length > 0 ? (
                <div className="aspect-video w-full overflow-hidden bg-muted">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-video w-full bg-muted flex items-center justify-center">
                  <Package className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
              <CardHeader>
                <CardTitle className="line-clamp-1">{product.name}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {product.description || "No description"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Retail:</span>
                    <span className="font-semibold">{formatPrice(product.retail_price)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Wholesale:</span>
                    <span className="font-semibold">{formatPrice(product.wholesale_price)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Min Order:</span>
                    <Badge variant="secondary">{product.min_order_qty}</Badge>
                  </div>
                  {product.category_name && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Category:</span>
                      <Badge variant="outline">{product.category_name}</Badge>
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" size="sm">
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteProduct(product.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <CreateProductModal
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        onSuccess={handleProductAdded}
        shopId={shop.id}
      />
    </div>
  );
}
