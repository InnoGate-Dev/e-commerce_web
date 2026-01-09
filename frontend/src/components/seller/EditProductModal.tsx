import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Upload, Loader2, Grid3x3 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import axios from "axios";
import ProductModelsModal from "@/components/seller/ProductModelsModal";

interface Category {
  id: string;
  name: string;
  is_default: boolean;
  category_level: "main" | "sub";
}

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

interface EditProductModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  product: Product | null;
}

export default function EditProductModal({ open, onOpenChange, onSuccess, product }: EditProductModalProps) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [retailPrice, setRetailPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [minOrderQty, setMinOrderQty] = useState("1");
  const [stockQty, setStockQty] = useState("0");
  const [categoryId, setCategoryId] = useState("");
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [isModelsModalOpen, setIsModelsModalOpen] = useState(false);

  // Helper function to extract object path from GCS signed URL
  const extractObjectPath = (url: string): string => {
    try {
      // If it's already a path (not a full URL), return as is
      if (!url.startsWith('http')) {
        return url;
      }
      
      // Extract the path between bucket name and query parameters
      // Format: https://storage.googleapis.com/bucket-name/object/path?params
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      // Remove empty string and bucket name, keep the object path
      const objectPath = pathParts.slice(2).join('/');
      console.log("[EditProduct] Extracted object path:", objectPath, "from URL:", url);
      return objectPath;
    } catch (error) {
      console.error("[EditProduct] Failed to extract object path from:", url, error);
      return url; // Return original if extraction fails
    }
  };

  // Load product data when modal opens
  useEffect(() => {
    const loadData = async () => {
      console.log("[EditProduct] useEffect triggered - open:", open, "product:", product);
      if (open && product) {
        console.log("[EditProduct] Loading product data into form");
        console.log("[EditProduct] Product category_id:", product.category_id);
        
        // First, fetch categories
        await fetchCategories();
        
        // Then set all form fields including categoryId
        setName(product.name || "");
        setDescription(product.description || "");
        setRetailPrice(product.retail_price?.toString() || "");
        setWholesalePrice(product.wholesale_price?.toString() || "");
        setMinOrderQty(product.min_order_qty?.toString() || "1");
        setStockQty(product.stock_quantity?.toString() || "0");
        setExistingImages(product.images || []);
        
        // Set categoryId after a small delay to ensure Select is ready
        setTimeout(() => {
          if (product.category_id) {
            console.log("[EditProduct] Setting categoryId to:", product.category_id);
            setCategoryId(product.category_id);
          }
        }, 100);
      }
    };
    
    loadData();
  }, [open, product]);

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        const categoriesData = data.data?.categories || data.categories || [];
        setCategories(categoriesData);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      toast.error("Failed to load categories");
    }
  };

  const handleNewImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const totalImages = existingImages.length + newImages.length + files.length;
      
      // Limit to 5 images
      if (totalImages > 5) {
        toast.error(`You can only upload up to 5 images. Currently you have ${existingImages.length + newImages.length} images.`);
        return;
      }
      
      setNewImages((prev) => [...prev, ...files]);
      
      const previews = files.map(file => URL.createObjectURL(file));
      setNewImagePreviews((prev) => [...prev, ...previews]);
    }
  };

  const removeNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
    setNewImagePreviews((prev) => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const removeExistingImage = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async (): Promise<string[]> => {
    const uploadedUrls: string[] = [];
    
    for (const image of newImages) {
      const formData = new FormData();
      formData.append("image", image);
      formData.append("type", "product");

      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/upload`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        if (response.ok) {
          const responseData = await response.json();
          const uploadData = responseData.data || responseData;
          if (uploadData.url) {
            uploadedUrls.push(uploadData.url);
          }
        } else {
          toast.error(`Failed to upload image: ${image.name}`);
          throw new Error("Image upload failed");
        }
      } catch (error) {
        console.error("Upload error:", error);
        throw error;
      }
    }
    return uploadedUrls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("[EditProduct] handleSubmit called");
    console.log("[EditProduct] Product:", product);
    console.log("[EditProduct] Form values:", { name, categoryId, minOrderQty, retailPrice, wholesalePrice });
    
    // Validate each required field individually with specific messages
    if (!product) {
      console.log("[EditProduct] Validation failed - no product");
      toast.error("Product data is missing");
      return;
    }
    
    if (!name || name.trim() === "") {
      console.log("[EditProduct] Validation failed - missing name");
      toast.error("Product name is required");
      return;
    }
    
    if (!categoryId) {
      console.log("[EditProduct] Validation failed - missing category");
      toast.error("Please select a category");
      return;
    }
    
    if (!minOrderQty || parseInt(minOrderQty) < 1) {
      console.log("[EditProduct] Validation failed - invalid min order quantity");
      toast.error("Minimum order quantity must be at least 1");
      return;
    }

    if (!retailPrice && !wholesalePrice) {
      console.log("[EditProduct] Validation failed - missing prices");
      toast.error("Please provide at least one price (Retail or Wholesale)");
      return;
    }

    console.log("[EditProduct] Validation passed, starting update...");
    setLoading(true);
    setUploading(true);

    try {
      // Upload new images
      console.log("[EditProduct] Uploading", newImages.length, "new images");
      const newUploadedUrls = await uploadImages();
      console.log("[EditProduct] Images uploaded:", newUploadedUrls);
      setUploading(false);

      // Extract object paths from existing images (they come as signed URLs from the API)
      const existingImagePaths = existingImages.map(url => extractObjectPath(url));
      console.log("[EditProduct] Existing image paths:", existingImagePaths);
      
      // Combine existing image paths with newly uploaded image paths
      const allImages = [...existingImagePaths, ...newUploadedUrls];
      console.log("[EditProduct] All images (object paths only):", allImages);

      // Update product
      const payload = {
        name,
        description,
        category_id: categoryId,
        retail_price: retailPrice ? parseFloat(retailPrice) : undefined,
        wholesale_price: wholesalePrice ? parseFloat(wholesalePrice) : undefined,
        min_order_qty: parseInt(minOrderQty),
        stock_quantity: parseInt(stockQty),
        images: allImages,
      };
      
      console.log("[EditProduct] Sending update request with payload:", payload);
      console.log("[EditProduct] Update URL:", `${import.meta.env.VITE_API_URL}/products/${product.id}`);

      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/products/${product.id}`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      console.log("[EditProduct] Update response:", response);

      if (response.status === 200) {
        console.log("[EditProduct] Update successful!");
        toast.success("Product updated successfully");
        onSuccess();
        onOpenChange(false);
        resetForm();
      } else {
        console.log("[EditProduct] Unexpected response status:", response.status);
      }
    } catch (error: any) {
      console.error("[EditProduct] Update failed:", error);
      console.error("[EditProduct] Error response:", error.response?.data);
      toast.error(error.response?.data?.error?.message || "Failed to update product");
    } finally {
      console.log("[EditProduct] Request completed, resetting loading state");
      setLoading(false);
      setUploading(false);
    }
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setRetailPrice("");
    setWholesalePrice("");
    setMinOrderQty("1");
    setStockQty("0");
    setCategoryId("");
    setNewImages([]);
    setNewImagePreviews([]);
    setExistingImages([]);
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      resetForm();
    }
    onOpenChange(open);
  };

  return (
    <>
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between pr-8">
            <div>
              <DialogTitle>Edit Product</DialogTitle>
              <DialogDescription>
                Update the product details and images.
              </DialogDescription>
            </div>
            {product && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsModelsModalOpen(true)}
              >
                <Grid3x3 className="mr-2 h-4 w-4" />
                Manage Models {product.model_count ? `(${product.model_count})` : ''}
              </Button>
            )}
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input 
                  id="name" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="e.g. Premium Cotton T-Shirt"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select 
                  value={categoryId} 
                  onValueChange={(value) => {
                    console.log("[EditProduct] Category changed to:", value);
                    setCategoryId(value);
                  }}
                  key={`category-${product?.id}`}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                     {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name} {cat.is_default ? "(System)" : "(Custom)"}
                        </SelectItem>
                     ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea 
                  id="description" 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Product description..."
                  rows={4}
                />
              </div>
            </div>

            {/* Pricing & Inventory */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="retailPrice">Retail Price</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-muted-foreground">Rs</span>
                    <Input 
                      id="retailPrice" 
                      type="number" 
                      step="0.01"
                      className="pl-10"
                      value={retailPrice} 
                      onChange={(e) => setRetailPrice(e.target.value)} 
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wholesalePrice">Wholesale Price</Label>
                  <div className="relative">
                     <span className="absolute left-3 top-2.5 text-muted-foreground">Rs</span>
                    <Input 
                      id="wholesalePrice" 
                      type="number" 
                      step="0.01"
                      className="pl-10"
                      value={wholesalePrice} 
                      onChange={(e) => setWholesalePrice(e.target.value)} 
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="minOrderQty">Min Order Quantity *</Label>
                <br />
                <Label className="text-xs text-muted-foreground">Valid only for wholesale orders</Label>
                <Input 
                  id="minOrderQty" 
                  type="number" 
                  min="1"
                  value={minOrderQty} 
                  onChange={(e) => setMinOrderQty(e.target.value)} 
                  required
                />
              </div>

               {/* Image Upload */}
               <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Product Images</Label>
                  <span className="text-xs text-muted-foreground">
                    {existingImages.length + newImages.length} / 5 images
                  </span>
                </div>
                
                {/* Existing Images */}
                {existingImages.length > 0 && (
                  <>
                    <p className="text-xs text-muted-foreground mb-2">Existing Images:</p>
                    <div className="flex flex-wrap gap-4 mb-2">
                      {existingImages.map((src, index) => (
                        <div key={index} className="relative w-24 h-24 border rounded-md overflow-hidden group">
                          <img src={src} alt={`Existing ${index}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeExistingImage(index)}
                            className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
                
                {/* New Images */}
                {newImagePreviews.length > 0 && (
                  <>
                    <p className="text-xs text-muted-foreground mb-2">New Images to Upload:</p>
                    <div className="flex flex-wrap gap-4 mb-2">
                      {newImagePreviews.map((src, index) => (
                        <div key={index} className="relative w-24 h-24 border rounded-md overflow-hidden group">
                          <img src={src} alt={`New ${index}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeNewImage(index)}
                            className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
                
                {/* Upload Button */}
                {(existingImages.length + newImages.length) < 5 ? (
                  <>
                    <div className="w-24 h-24 border-2 border-dashed rounded-md flex items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors relative">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleNewImageChange}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <Upload className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Add more images (max 5 total)
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-amber-600">
                    Maximum of 5 images reached. Remove some to add new ones.
                  </p>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleClose(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {uploading ? "Uploading Images..." : "Updating Product..."}
                </>
              ) : (
                "Update Product"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    {product && (
      <ProductModelsModal
        open={isModelsModalOpen}
        onOpenChange={setIsModelsModalOpen}
        productId={product.id}
        productName={product.name}
      />
    )}
    </>
  );
}
