import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, Plus, Search, Filter, Store, Edit, Trash2, Layers } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import CreateProductModal from "@/components/seller/CreateProductModal";
import EditProductModal from "@/components/seller/EditProductModal";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Shop {
  id: string;
  shop_name: string;
  description?: string;
}

interface Product {
  id: string;
  shop_id: string;
  seller_id: string;
  shop_name?: string;
  name: string;
  category_id?: string;
  category_name: string;
  retail_price: number;
  wholesale_price: number;
  min_order_qty: number;
  description?: string;
  images: string[];
  created_at: string;
  updated_at: string;
  review_count: number;
  average_rating: number;
  model_count?: number;
}

interface ProductsManagementProps {
  onNavigate?: (section: string) => void;
}

export default function ProductsManagement({ onNavigate }: ProductsManagementProps) {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [shops, setShops] = useState<Shop[]>([]);
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null); // null = "All Shops"
  const [products, setProducts] = useState<Product[]>([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  
  // Edit Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  
  // Models Modal State
  const [modelsModalOpen, setModelsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{id: string, name: string} | null>(null);
  
  // Delete Dialog State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  useEffect(() => {
    if (user?.id && token) {
      checkShopAndFetchProducts();
    }
  }, [user, token]);

  const checkShopAndFetchProducts = async () => {
    setLoading(true);
    try {
      // Use new endpoint that returns both shops and products in one request
      console.log("🔍 Fetching shops and products from:", `${import.meta.env.VITE_API_URL}/sellers/me/shop-products?limit=50`);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/sellers/me/shop-products?limit=50`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log("📡 API Response Status:", res.status, res.statusText);
      
      if (res.ok) {
        const data = await res.json();
        console.log("📦 Raw response:", data);
        
        // Handle different response structures
        const responseData = data.data || data;
        const shopList = responseData.shops || [];
        const productList = responseData.products || [];
        
        console.log("🏪 Processed shop list:", shopList);
        console.log("📦 Processed product list:", productList);
        
        setShops(shopList);
        setProducts(productList);
        
        // If no shops, show "No Shop Found" screen will be handled by UI logic
        if (shopList.length === 0) {
          console.log("❌ No shops found - showing empty state");
        }
      } else {
        console.log("❌ API request failed with status:", res.status);
        const errorText = await res.text();
        console.log("❌ Error response:", errorText);
      }
    } catch (error) {
      console.error("💥 Error fetching data", error);
    } finally {
      setLoading(false);
    }
  };

  // Simplified fetchProducts - now just refreshes from the same endpoint
  const fetchProducts = async () => {
    await checkShopAndFetchProducts();
  };

  const handleDeleteProduct = async (product: Product) => {
    setProductToDelete(product);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/products/${productToDelete.id}`, {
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
    } finally {
      setDeleteDialogOpen(false);
      setProductToDelete(null);
    }
  };

  const openModelsModal = (product: Product) => {
    setSelectedProduct({ id: product.id, name: product.name });
    setModelsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setProductToEdit(product);
    setEditModalOpen(true);
  };

  if (loading) {
     return <div className="flex items-center justify-center p-12">Loading...</div>;
  }

  // Calculate filtered products based on selected shop
  const filteredProducts = selectedShopId 
    ? products.filter(p => p.shop_id === selectedShopId)
    : products;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Products Management</h2>
          <p className="text-muted-foreground">
            Create, edit, and manage your product listings
          </p>
        </div>
        <Button onClick={() => setCreateModalOpen(true)} disabled={shops.length === 0}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Product
        </Button>
      </div>

      {/* Show "No Shop" message only if user has NO shops AND NO products */}
      {shops.length === 0 && products.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Store className="h-20 w-20 text-muted-foreground mb-6" />
            <h3 className="text-xl font-semibold mb-2">No Shop Found</h3>
            <p className="text-muted-foreground mb-6 text-center max-w-sm">
              You need to create a shop before you can list products.
            </p>
            <Button onClick={() => onNavigate?.('shops')}>
              Create Shop
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Your Products</CardTitle>
              <CardDescription>View and manage all your products</CardDescription>
            </div>
            <div className="flex gap-2">
              {/* Shop Filter Dropdown */}
              {shops.length > 0 && (
                <Select value={selectedShopId || "all"} onValueChange={(value) => setSelectedShopId(value === "all" ? null : value)}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by shop" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Shops ({products.length})</SelectItem>
                    {shops.map((shop) => (
                      <SelectItem key={shop.id} value={shop.id}>
                        {shop.shop_name} ({products.filter(p => p.shop_id === shop.id).length})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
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
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Package className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {selectedShopId ? "No products in this shop" : "No products yet"}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {selectedShopId ? "Try selecting a different shop" : "Start by adding your first product to sell"}
              </p>
              {!selectedShopId && shops.length > 0 && (
                <Button onClick={() => setCreateModalOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Product
                </Button>
              )}
            </div>
          ) : (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Image</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Shop</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Price (Retail/Wholesale)</TableHead>
                        <TableHead>Min Qty</TableHead>
                        <TableHead>Models</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredProducts.map((product) => (
                        <TableRow key={product.id}>
                            <TableCell>
                                {product.images && product.images.length > 0 ? (
                                    <img src={product.images[0]} alt={product.name} className="w-12 h-12 object-cover rounded-md" />
                                ) : (
                                    <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center text-xs text-muted-foreground">No Img</div>
                                )}
                            </TableCell>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>
                              {product.shop_name ? (
                                <Badge variant="secondary">{product.shop_name}</Badge>
                              ) : (
                                <span className="text-xs text-muted-foreground">No shop</span>
                              )}
                            </TableCell>
                            <TableCell><Badge variant="outline">{product.category_name}</Badge></TableCell>
                            <TableCell>
                                <div className="flex flex-col text-sm">
                                    <span>R: {formatCurrency(product.retail_price, 2)}</span>
                                    <span>W: {formatCurrency(product.wholesale_price, 2)}</span>
                                </div>
                            </TableCell>
                            <TableCell>{product.min_order_qty}</TableCell>
                            <TableCell>
                              {product.model_count && product.model_count > 0 ? (
                                <Badge variant="secondary" className="font-mono">
                                  {product.model_count} {product.model_count === 1 ? 'variant' : 'variants'}
                                </Badge>
                              ) : (
                                <span className="text-xs text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                     <Button variant="outline" size="sm" onClick={() => openModelsModal(product)} title="Manage Models">
                                        <Layers className="h-4 w-4" />
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => openEditModal(product)} title="Edit">
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button variant="destructive" size="sm" onClick={() => handleDeleteProduct(product)} title="Delete">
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
      )}

      <CreateProductModal 
        open={createModalOpen} 
        onOpenChange={setCreateModalOpen} 
        onSuccess={fetchProducts}
        shops={shops}
      />
      
      {productToEdit && (
        <EditProductModal 
          open={editModalOpen} 
          onOpenChange={setEditModalOpen} 
          onSuccess={fetchProducts}
          product={productToEdit}
        />
      )}
      
      {selectedProduct && (
        <ProductModelsModal 
            open={modelsModalOpen}
            onOpenChange={setModelsModalOpen}
            productId={selectedProduct.id}
            productName={selectedProduct.name}
        />
      )}
      
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{productToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setProductToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteProduct}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
