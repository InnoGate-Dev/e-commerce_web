import { useState, useEffect } from "react";
import { shopApi, Shop } from "@/lib/shopApi";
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
import { Store, Edit, Trash2, Plus, Package } from "lucide-react";
import { toast } from "sonner";
import CreateShopModal from "@/components/CreateShopModal";
import EditShopModal from "@/components/EditShopModal";
import ShopProducts from "@/components/ShopProducts";

interface ShopListProps {
  onSelectShop?: (shop: Shop) => void;
}

export default function ShopList({ onSelectShop }: ShopListProps) {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [shopToEdit, setShopToEdit] = useState<Shop | null>(null);
  const [shopToDelete, setShopToDelete] = useState<Shop | null>(null);

  const fetchShops = async () => {
    try {
      setLoading(true);
      const response = await shopApi.getUserShops(1, 100);
      
      // Debug logging
      console.log("=== SHOP FETCH DEBUG ===");
      console.log("Full response:", response);
      console.log("Response type:", typeof response);
      
      // Handle wrapped response structure {success: true, data: {...}}
      const shopsData = (response as any).data?.shops || response.shops || [];
      console.log("Shops data:", shopsData);
      console.log("Is array?:", Array.isArray(shopsData));
      console.log("Shops length:", shopsData.length);
      console.log("========================");
      
      setShops(shopsData);
    } catch (error) {
      console.error("Failed to fetch shops:", error);
      toast.error("Failed to load shops");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();
  }, []);

  const handleDeleteClick = (shop: Shop) => {
    setShopToDelete(shop);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!shopToDelete) return;

    try {
      await shopApi.deleteShop(shopToDelete.id);
      toast.success("Shop deleted successfully");
      setIsDeleteDialogOpen(false);
      setShopToDelete(null);
      fetchShops();
    } catch (error) {
      console.error("Failed to delete shop:", error);
      toast.error("Failed to delete shop");
    }
  };

  const handleShopCreated = () => {
    setIsCreateModalOpen(false);
    fetchShops();
  };

  const handleShopUpdated = () => {
    setIsEditModalOpen(false);
    setShopToEdit(null);
    fetchShops();
  };

  const handleSelectShop = (shop: Shop) => {
    setSelectedShop(shop);
    if (onSelectShop) {
      onSelectShop(shop);
    }
  };

  const handleEditShop = (shop: Shop) => {
    setShopToEdit(shop);
    setIsEditModalOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500";
      case "inactive":
        return "bg-gray-500";
      case "suspended":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  // If a shop is selected, show the products view
  if (selectedShop) {
    return <ShopProducts shop={selectedShop} onBack={() => setSelectedShop(null)} />;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading shops...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">My Shops</h2>
          <p className="text-muted-foreground">
            Manage your virtual shops and products
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Shop
        </Button>
      </div>

      {shops.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-12">
            <Store className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No shops yet</h3>
            <p className="text-muted-foreground mb-4 text-center">
              Create your first shop to start selling products
            </p>
            <Button onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Shop
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shops.map((shop) => (
            <Card key={shop.id} className="overflow-hidden">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      {shop.logo ? (
                        <img
                          src={shop.logo}
                          alt={shop.shop_name}
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                      ) : (
                        <Store className="h-6 w-6 text-primary" />
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{shop.shop_name}</CardTitle>
                      <Badge className={getStatusColor(shop.status)} variant="secondary">
                        {shop.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="line-clamp-2">
                  {shop.description || "No description provided"}
                </CardDescription>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSelectShop(shop)}
                >
                  <Package className="mr-2 h-4 w-4" />
                  Products
                </Button>
                <div className="flex space-x-2">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleEditShop(shop)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteClick(shop)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <CreateShopModal
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleShopCreated}
      />

      {shopToEdit && (
        <EditShopModal
          open={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setShopToEdit(null);
          }}
          onSuccess={handleShopUpdated}
          shop={shopToEdit}
        />
      )}

      {/* Delete Confirmation Dialog with Detailed Warning */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive">
              ⚠️ Delete Shop: {shopToDelete?.shop_name}?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p className="font-semibold text-foreground">
                This action cannot be undone and will permanently delete:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>All products in this shop</li>
                <li>All product models/variants</li>
                <li>All product and model images</li>
                <li>Shop logo and banner</li>
              </ul>
              <p className="text-destructive font-medium pt-2">
                Are you sure you want to proceed?
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShopToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Shop
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
