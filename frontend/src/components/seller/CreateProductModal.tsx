import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Upload, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface Category {
  id: string; // UUID
  name: string;
  is_default: boolean;
  category_level: "main" | "sub";
}

interface CreateProductModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  shopId: string;
}

export default function CreateProductModal({ open, onOpenChange, onSuccess, shopId }: CreateProductModalProps) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [retailPrice, setRetailPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [minOrderQty, setMinOrderQty] = useState("1");
  const [categoryId, setCategoryId] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchCategories();
    }
  }, [open]);

  const fetchCategories = async () => {
    try {
      const apiUrl = `${import.meta.env.VITE_API_URL}/categories`;
      console.log("🔍 Fetching categories from:", apiUrl);
      console.log("🔑 Token present:", !!token);
      
      const response = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log("📡 Response status:", response.status);
      console.log("📡 Response headers:", Object.fromEntries(response.headers.entries()));
      
      if (response.ok) {
        const data = await response.json();
        console.log("📦 Full API response:", data);
        
        // Handle nested response structure: {success: true, data: {categories: [...], ...}}
        const categoriesData = data.data?.categories || data.categories || [];
        console.log("📋 Categories array:", categoriesData);
        console.log("📊 Number of categories:", categoriesData.length || 0);
        
        setCategories(categoriesData);
      } else {
        const text = await response.text();
        console.error("❌ Response not OK:", response.status);
        console.error("❌ Response body:", text.substring(0, 200));
        toast.error("Failed to load categories");
      }
    } catch (error) {
      console.error("💥 Error fetching categories:", error);
      toast.error("Failed to load categories");
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setImages((prev) => [...prev, ...newFiles]);
      
      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      setImagePreviews((prev) => [...prev, ...newPreviews]);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => {
      // Revoke the URL to avoid memory leaks
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const uploadImages = async (): Promise<string[]> => {
    const uploadedUrls: string[] = [];
    
    console.log("=== STARTING IMAGE UPLOADS ===");
    console.log("Number of images to upload:", images.length);
    
    for (const image of images) {
      const formData = new FormData();
      formData.append("image", image);
      // Determine type based on where we are displaying (product images)
      formData.append("type", "product"); 

      console.log(`Uploading image: ${image.name}, size: ${image.size}`);

      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/upload`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        console.log(`Upload response status: ${response.status}`);
        
        if (response.ok) {
          const responseData = await response.json();
          console.log("Upload response data:", responseData);
          
          // Handle wrapped response: {success: true, data: {url: ..., filename: ..., ...}}
          const uploadData = responseData.data || responseData;
          console.log("Unwrapped upload data:", uploadData);
          console.log("Extracted URL:", uploadData.url);
          
          // The URL should be the object path like "product_images/filename.jpg"
          if (!uploadData.url || uploadData.url.trim() === "") {
            console.error("ERROR: Upload returned empty URL!");
            console.error("Full response:", responseData);
            toast.error(`Upload returned empty URL for ${image.name}`);
            throw new Error("Upload returned empty URL");
          }
          
          uploadedUrls.push(uploadData.url);
        } else {
          const errorText = await response.text();
          console.error("Upload failed:", errorText);
          toast.error(`Failed to upload image: ${image.name}`);
          throw new Error("Image upload failed");
        }
      } catch (error) {
        console.error("Upload error:", error);
        throw error;
      }
    }
    
    console.log("=== UPLOAD COMPLETE ===");
    console.log("Total uploaded URLs:", uploadedUrls);
    return uploadedUrls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !categoryId || !minOrderQty) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!retailPrice && !wholesalePrice) {
      toast.error("Please provide at least one price (Retail or Wholesale)");
      return;
    }

    setLoading(true);
    setUploading(true);

    try {
      // 1. Upload images
      const imageUrls = await uploadImages();
      setUploading(false);

      // 2. Create product
      const payload = {
        shop_id: shopId,
        name,
        description,
        category_id: categoryId,
        retail_price: retailPrice ? parseFloat(retailPrice) : undefined,
        wholesale_price: wholesalePrice ? parseFloat(wholesalePrice) : undefined,
        min_order_qty: parseInt(minOrderQty),
        images: imageUrls,
      };

      const response = await fetch(`${import.meta.env.VITE_API_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create product");
      }

      toast.success("Product created successfully");
      onSuccess();
      onOpenChange(false);
      
      // Reset form
      setName("");
      setDescription("");
      setRetailPrice("");
      setWholesalePrice("");
      setMinOrderQty("1");
      setCategoryId("");
      setImages([]);
      setImagePreviews([]);
    } catch (error: any) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Product</DialogTitle>
          <DialogDescription>
            Fill in the details to add a new product to your shop.
          </DialogDescription>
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
                <Select value={categoryId} onValueChange={setCategoryId}>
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
                <Label>Product Images</Label>
                <div className="flex flex-wrap gap-4 mb-2">
                  {imagePreviews.map((src, index) => (
                    <div key={index} className="relative w-24 h-24 border rounded-md overflow-hidden group">
                      <img src={src} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  <div className="w-24 h-24 border-2 border-dashed rounded-md flex items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors relative">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <Upload className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Upload multiple images. First image will be the main one.
                </p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {uploading ? "Uploading Images..." : "Creating Product..."}
                </>
              ) : (
                "Create Product"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
