import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, Plus, Search, Filter, Store, Edit, Trash2, Layers } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import CreateProductModal from "@/components/seller/CreateProductModal";
import ProductModelsModal from "@/components/seller/ProductModelsModal";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useNavigate } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface Product {
  id: string;
  name: string;
  category_name: string;
  retail_price: number;
  wholesale_price: number;
  min_order_qty: number;
  images: string[];
  created_at: string;
  review_count: number;
  average_rating: number;
}

export default function ProductsManagement() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [shopId, setShopId] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  
  // Models Modal State
  const [modelsModalOpen, setModelsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{id: string, name: string} | null>(null);

  useEffect(() => {
    if (user?.id && token) {
      checkShopAndFetchProducts();
    }
  }, [user, token]);

  const checkShopAndFetchProducts = async () => {
    setLoading(true);
    try {
      // 1. Check if user has a shop
      console.log("🔍 Fetching shops from:", `${import.meta.env.VITE_API_URL}/shops/my-shops`);
      console.log("🔑 Token exists:", !!token);
      
      const shopRes = await fetch(`${import.meta.env.VITE_API_URL}/shops/my-shops`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log("📡 Shop API Response Status:", shopRes.status, shopRes.statusText);
      
      if (shopRes.ok) {
        const shops = await shopRes.json();
        console.log("📦 Raw shops response:", shops);
        console.log("📦 Type of response:", typeof shops, "Is Array:", Array.isArray(shops));
      
        const shopList = Array.isArray(shops) ? shops : (shops.shops || []);
        console.log("🏪 Processed shop list:", shopList);
        console.log("🏪 Shop list length:", shopList.length);
        
        if (shopList.length > 0) {
            const activeShop = shopList[0]; // Simplification
            console.log("✅ Active shop selected:", activeShop);
            console.log("✅ Shop ID:", activeShop.id);
            setShopId(activeShop.id);
            // Pass the shopId directly to avoid race condition
            await fetchProducts(activeShop.id);
        } else {
            console.log("❌ No shops found in list");
            setShopId(null);
        }
      } else {
        console.log("❌ Shop API request failed with status:", shopRes.status);
        const errorText = await shopRes.text();
        console.log("❌ Error response:", errorText);
      }
    } catch (error) {
      console.error("💥 Error fetching shop/products", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async (currentShopId?: string) => {
    const effectiveShopId = currentShopId || shopId;
    if (!effectiveShopId) return;
    
    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/sellers/${user?.id}/products?limit=50`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            setProducts(data.products || []);
        }
    } catch (error) {
        console.error("Error fetching products", error);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    
    try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/products/${productId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.ok) {
            toast.success("Product deleted successfully");
            fetchProducts();
        } else {
            toast.error("Failed to delete product");
        }
    } catch (error) {
        toast.error("Error deleting product");
    }
  };

  const openModelsModal = (product: Product) => {
    setSelectedProduct({ id: product.id, name: product.name });
    setModelsModalOpen(true);
  };

  if (loading) {
     return <div className="flex items-center justify-center p-12">Loading...</div>;
  }

  // 1. No Shop State
  if (!shopId) {
    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Products Management</h2>
            <Card>
                <CardContent className="flex flex-col items-center justify-center py-16">
                    <Store className="h-20 w-20 text-muted-foreground mb-6" />
                    <h3 className="text-xl font-semibold mb-2">No Shop Found</h3>
                    <p className="text-muted-foreground mb-6 text-center max-w-sm">
                        You need to create a shop before you can list products.
                    </p>
                    <Button onClick={() => navigate("/dashboard/seller/shop")}>
                        Create Shop
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Products Management</h2>
          <p className="text-muted-foreground">
            Create, edit, and manage your product listings
          </p>
        </div>
        <Button onClick={() => setCreateModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Product
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Your Products</CardTitle>
              <CardDescription>View and manage all your products</CardDescription>
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search products..." className="pl-9 w-64" />
              </div>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Package className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No products yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Start by adding your first product to sell
              </p>
              <Button onClick={() => setCreateModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Product
              </Button>
            </div>
          ) : (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Image</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Price (Retail/Wholesale)</TableHead>
                        <TableHead>Min Qty</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {products.map((product) => (
                        <TableRow key={product.id}>
                            <TableCell>
                                {product.images && product.images.length > 0 ? (
                                    <img src={product.images[0]} alt={product.name} className="w-12 h-12 object-cover rounded-md" />
                                ) : (
                                    <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center text-xs text-muted-foreground">No Img</div>
                                )}
                            </TableCell>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell><Badge variant="outline">{product.category_name}</Badge></TableCell>
                            <TableCell>
                                <div className="flex flex-col text-sm">
                                    <span>R: {formatCurrency(product.retail_price, 2)}</span>
                                    <span>W: {formatCurrency(product.wholesale_price, 2)}</span>
                                </div>
                            </TableCell>
                            <TableCell>{product.min_order_qty}</TableCell>
                            <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                     <Button variant="outline" size="sm" onClick={() => openModelsModal(product)} title="Manage Models">
                                        <Layers className="h-4 w-4" />
                                    </Button>
                                    <Button variant="outline" size="sm" title="Edit">
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button variant="destructive" size="sm" onClick={() => handleDeleteProduct(product.id)} title="Delete">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CreateProductModal 
        open={createModalOpen} 
        onOpenChange={setCreateModalOpen} 
        onSuccess={fetchProducts}
        shopId={shopId || ""}
      />
      
      {selectedProduct && (
        <ProductModelsModal 
            open={modelsModalOpen}
            onOpenChange={setModelsModalOpen}
            productId={selectedProduct.id}
            productName={selectedProduct.name}
        />
      )}
    </div>
  );
}
