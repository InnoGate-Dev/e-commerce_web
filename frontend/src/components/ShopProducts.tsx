import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { ArrowLeft, Plus, Edit, Trash2, Package, Grid3x3 } from "lucide-react";
import { toast } from "sonner";
import { Shop } from "@/lib/shopApi";
import CreateProductModal from "@/components/seller/CreateProductModal";
import EditProductModal from "@/components/seller/EditProductModal";
import ProductModelsModal from "@/components/seller/ProductModelsModal";
import { useAuth } from "@/contexts/AuthContext";
import { formatCurrency } from "@/lib/utils";
import { LoadingSpinner } from "@/components/ui/loading-spinner";



interface Product {
  id: string;
  shop_id: string;
  seller_id: string;
  name: string;
  category_id?: string;
  retail_price?: number;
  wholesale_price?: number;
  min_order_qty: number;
  stock_quantity: number;
  description?: string;
  images: string[];
  created_at: string;
  updated_at: string;
  category_name?: string;
  models?: Array<{
    id: string;
    model_description?: string;
    model_retail_price?: number;
    model_wholesale_price?: number;
    images: string[];
  }>;
  model_count?: number;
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
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [isModelsModalOpen, setIsModelsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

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

  const handleDeleteClick = (product: Product) => {
    setProductToDelete(product);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;

    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/products/${productToDelete.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success("Product deleted successfully");
      setIsDeleteDialogOpen(false);
      setProductToDelete(null);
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

  const handleEditClick = (product: Product) => {
    setProductToEdit(product);
    setIsEditModalOpen(true);
  };

  const handleProductUpdated = () => {
    setIsEditModalOpen(false);
    fetchProducts();
  };

  const handleManageModels = (product: Product) => {
    setSelectedProduct(product);
    setIsModelsModalOpen(true);
  };



  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <LoadingSpinner message="Loading products..." />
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
                    <span className="font-semibold">{formatCurrency(product.retail_price || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Wholesale:</span>
                    <span className="font-semibold">{formatCurrency(product.wholesale_price || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Min Order:</span>
                    <Badge variant="secondary">{product.min_order_qty}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Stock:</span>
                    <Badge variant={product.stock_quantity > 0 ? "outline" : "destructive"}>
                      {product.stock_quantity}
                    </Badge>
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
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEditClick(product)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleManageModels(product)}>
                    <Grid3x3 className="mr-2 h-4 w-4" />
                    Models {product.model_count ? `(${product.model_count})` : ''}
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteClick(product)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{productToDelete?.name}</strong>? This action cannot be undone and will permanently delete the product and all its associated images from storage.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setProductToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <CreateProductModal
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        onSuccess={handleProductAdded}
        shops={[shop]}
      />
      
      <EditProductModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        onSuccess={handleProductUpdated}
        product={productToEdit}
      />

      {selectedProduct && (
        <ProductModelsModal
          open={isModelsModalOpen}
          onOpenChange={setIsModelsModalOpen}
          productId={selectedProduct.id}
          productName={selectedProduct.name}
        />
      )}
    </div>
  );
}
