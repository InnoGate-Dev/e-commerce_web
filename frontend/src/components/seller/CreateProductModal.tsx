import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Upload, Loader2, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

interface Category {
  id: string; // UUID
  name: string;
  is_default: boolean;
  category_level: "main" | "sub";
}

interface Shop {
  id: string;
  shop_name: string;
}

interface ProductModel {
  name: string;
  description: string;
  retailPrice: string;
  wholesalePrice: string;
  stockQuantity: string;
  images: File[];
  imagePreviews: string[];
}

interface CreateProductModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  shops: Shop[];
}

export default function CreateProductModal({
  open,
  onOpenChange,
  onSuccess,
  shops,
}: CreateProductModalProps) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  // Form states
  const [shopId, setShopId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [retailPrice, setRetailPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");

  const [minOrderQty, setMinOrderQty] = useState("1");
  const [stockQty, setStockQty] = useState("0");
  const [categoryId, setCategoryId] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [showModels, setShowModels] = useState(false);
  const [models, setModels] = useState<ProductModel[]>([]);

  useEffect(() => {
    if (open) {
      fetchCategories();
    }
  }, [open]);

  const fetchCategories = async () => {
    try {
      const apiUrl = `${import.meta.env.VITE_API_URL}/categories`;
      console.log("Fetching categories from:", apiUrl);
      console.log("Token present:", !!token);

      const response = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Response status:", response.status);
      console.log(
        "Response headers:",
        Object.fromEntries(response.headers.entries()),
      );

      if (response.ok) {
        const data = await response.json();
        console.log("Full API response:", data);

        // Handle nested response structure: {success: true, data: {categories: [...], ...}}
        const categoriesData = data.data?.categories || data.categories || [];
        console.log("Categories array:", categoriesData);
        console.log("Number of categories:", categoriesData.length || 0);

        setCategories(categoriesData);
      } else {
        const text = await response.text();
        console.error("Response not OK:", response.status);
        console.error("Response body:", text.substring(0, 200));
        toast.error("Failed to load categories");
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to load categories");
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setImages((prev) => [...prev, ...newFiles]);

      const newPreviews = newFiles.map((file) => URL.createObjectURL(file));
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

  const addModel = () => {
    setModels([
      ...models,
      {
        name: "",
        description: "",
        retailPrice: "",
        wholesalePrice: "",
        stockQuantity: "0",
        images: [],
        imagePreviews: [],
      },
    ]);
  };

  const removeModel = (index: number) => {
    const newModels = models.filter((_, i) => i !== index);
    models[index].imagePreviews.forEach((url) => URL.revokeObjectURL(url));
    setModels(newModels);
  };

  const updateModel = (
    index: number,
    field: keyof ProductModel,
    value: any,
  ) => {
    const newModels = [...models];
    newModels[index] = { ...newModels[index], [field]: value };
    setModels(newModels);
  };

  const handleModelImageChange = (
    modelIndex: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const preview = URL.createObjectURL(file);

      // Revoke old preview URL if exists
      const oldPreviews = models[modelIndex].imagePreviews || [];
      oldPreviews.forEach((url) => URL.revokeObjectURL(url));

      // Update both fields simultaneously to avoid state overwrite issues
      const newModels = [...models];
      newModels[modelIndex] = { 
        ...newModels[modelIndex], 
        images: [file],
        imagePreviews: [preview] 
      };
      setModels(newModels);
    }
  };

  const removeModelImage = (modelIndex: number, imageIndex: number) => {
    const model = models[modelIndex];
    const newImages = model.images.filter((_, i) => i !== imageIndex);
    const newPreviews = model.imagePreviews.filter((_, i) => i !== imageIndex);
    URL.revokeObjectURL(model.imagePreviews[imageIndex]);
    updateModel(modelIndex, "images", newImages);
    updateModel(modelIndex, "imagePreviews", newPreviews);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopId || !name || !categoryId || !minOrderQty) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!retailPrice || !wholesalePrice) {
      toast.error("Please provide at least one price (Retail or Wholesale)");
      return;
    }

    setLoading(true);
    setUploading(true);

    try {
      const imageUrls = await uploadImages();
      setUploading(false);

      // Upload model images and prepare models data
      const modelsData = [];
      console.log("=== PROCESSING MODELS ===");
      console.log("showModels:", showModels);
      console.log("models.length:", models.length);
      console.log("models data:", models);

      if (showModels && models.length > 0) {
        for (let i = 0; i < models.length; i++) {
          const model = models[i];
          console.log(`\n--- Processing Model ${i} ---`);
          console.log("Model description:", model.description);
          console.log("Model retail price:", model.retailPrice);
          console.log("Model wholesale price:", model.wholesalePrice);
          console.log("Model images array:", model.images);
          console.log("Model images length:", model.images.length);
          console.log("Model imagePreviews:", model.imagePreviews);

          const modelImageUrls: string[] = [];
          if (model.images.length > 0) {
            console.log(
              `Uploading ${model.images.length} images for model ${i}`,
            );
            for (const image of model.images) {
              console.log(
                "Uploading image:",
                image.name,
                image.size,
                image.type,
              );
              const formData = new FormData();
              formData.append("image", image);
              formData.append("type", "product_model");
              const response = await fetch(
                `${import.meta.env.VITE_API_URL}/upload`,
                {
                  method: "POST",
                  headers: { Authorization: `Bearer ${token}` },
                  body: formData,
                },
              );

              console.log(
                `Model image upload response status: ${response.status}`,
              );

              if (response.ok) {
                const responseData = await response.json();
                console.log("Model image upload response data:", responseData);

                // Handle wrapped response: {success: true, data: {url: ..., filename: ..., ...}}
                const uploadData = responseData.data || responseData;
                console.log("Unwrapped upload data:", uploadData);
                console.log("Extracted URL:", uploadData.url);

                // Validate the URL
                if (!uploadData.url || uploadData.url.trim() === "") {
                  console.error(
                    "ERROR: Model image upload returned empty URL!",
                  );
                  console.error("Full response:", responseData);
                  toast.error(`Upload returned empty URL for model image`);
                  throw new Error("Upload returned empty URL");
                }

                modelImageUrls.push(uploadData.url);
                console.log("Model image URL added:", uploadData.url);
              } else {
                const errorText = await response.text();
                console.error("Model image upload failed:", errorText);
                toast.error(`Failed to upload model image`);
                throw new Error("Model image upload failed");
              }
            }
          } else {
            console.log(`Model ${i} has no images to upload`);
          }

          console.log(`Model ${i} image URLs collected:`, modelImageUrls);
          modelsData.push({
            model_name: model.name || null,
            model_description: model.description || null,
            model_retail_price: model.retailPrice
              ? parseFloat(model.retailPrice)
              : null,
            model_wholesale_price: model.wholesalePrice
              ? parseFloat(model.wholesalePrice)
              : null,
            stock_quantity: parseInt(model.stockQuantity || "0"),
            images: modelImageUrls,
          });
        }
      }

      console.log("\n=== FINAL MODELS DATA ===");
      console.log("modelsData:", modelsData);

      const payload = {
        shop_id: shopId,
        name,
        description,
        category_id: categoryId,
        retail_price: retailPrice ? parseFloat(retailPrice) : undefined,
        wholesale_price: wholesalePrice
          ? parseFloat(wholesalePrice)
          : undefined,
        min_order_qty: parseInt(minOrderQty),
        stock_quantity: parseInt(stockQty),
        images: imageUrls,
        models: modelsData.length > 0 ? modelsData : undefined,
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
      setStockQty("0");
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
          {/* Shop Selection */}
          <div className="space-y-2">
            <Label htmlFor="shop">Shop *</Label>
            <Select value={shopId} onValueChange={setShopId} required>
              <SelectTrigger id="shop">
                <SelectValue placeholder="Select a shop for this product..." />
              </SelectTrigger>
              <SelectContent>
                {shops && shops.length > 0 ? (
                  shops.map((shop) => (
                    <SelectItem key={shop.id} value={shop.id}>
                      {shop.shop_name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="" disabled>
                    No shops available
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            {(!shops || shops.length === 0) && (
              <p className="text-xs text-destructive">
                No shops available. Please create a shop first.
              </p>
            )}
          </div>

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
                    <span className="absolute left-3 top-2.5 text-muted-foreground">
                      Rs
                    </span>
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
                    <span className="absolute left-3 top-2.5 text-muted-foreground">
                      Rs
                    </span>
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
                <Label className="text-xs text-muted-foreground">
                  Valid only for wholesale orders
                </Label>
                <Input
                  id="minOrderQty"
                  type="number"
                  min="1"
                  value={minOrderQty}
                  onChange={(e) => setMinOrderQty(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stockQty">Stock Quantity</Label>
                <Input
                  id="stockQty"
                  type="number"
                  min="0"
                  value={stockQty}
                  onChange={(e) => setStockQty(e.target.value)}
                  placeholder="0"
                />
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <Label>Product Images</Label>
                <div className="flex flex-wrap gap-4 mb-2">
                  {imagePreviews.map((src, index) => (
                    <div
                      key={index}
                      className="relative w-24 h-24 border rounded-md overflow-hidden group"
                    >
                      <img
                        src={src}
                        alt={`Preview ${index}`}
                        className="w-full h-full object-cover"
                      />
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

          {/* Product Models Section */}
          <Separator className="my-6" />
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-semibold">
                  Product Models/Variants (Optional)
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Add different variants like colors, sizes, etc.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowModels(!showModels)}
              >
                {showModels ? "Hide Models" : "Add Models"}
              </Button>
            </div>

            {showModels && (
              <div className="space-y-4 border rounded-lg p-4 bg-muted/30">
                {models.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No models added yet. Click "Add Model" below.
                  </p>
                )}

                {models.map((model, modelIndex) => (
                  <div
                    key={modelIndex}
                    className="border rounded-lg p-4 bg-background space-y-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Label className="font-semibold">
                        Model {modelIndex + 1}
                      </Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeModel(modelIndex)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <Label htmlFor={`model-name-${modelIndex}`}>
                          Model Name
                        </Label>
                        <Input
                          id={`model-name-${modelIndex}`}
                          value={model.name}
                          onChange={(e) =>
                            updateModel(modelIndex, "name", e.target.value)
                          }
                          placeholder="e.g., Red Large, Blue Medium"
                        />
                      </div>

                      <div>
                        <Label htmlFor={`model-desc-${modelIndex}`}>
                          Description
                        </Label>
                        <Input
                          id={`model-desc-${modelIndex}`}
                          value={model.description}
                          onChange={(e) =>
                            updateModel(
                              modelIndex,
                              "description",
                              e.target.value,
                            )
                          }
                          placeholder="e.g., Red, Size L"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <Label htmlFor={`model-retail-${modelIndex}`}>
                            Retail Price
                          </Label>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-muted-foreground text-sm">
                              Rs
                            </span>
                            <Input
                              id={`model-retail-${modelIndex}`}
                              type="number"
                              step="0.01"
                              className="pl-10"
                              value={model.retailPrice}
                              onChange={(e) =>
                                updateModel(
                                  modelIndex,
                                  "retailPrice",
                                  e.target.value,
                                )
                              }
                              placeholder="0.00"
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor={`model-wholesale-${modelIndex}`}>
                            Wholesale
                          </Label>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-muted-foreground text-sm">
                              Rs
                            </span>
                            <Input
                              id={`model-wholesale-${modelIndex}`}
                              type="number"
                              step="0.01"
                              className="pl-10"
                              value={model.wholesalePrice}
                              onChange={(e) =>
                                updateModel(
                                  modelIndex,
                                  "wholesalePrice",
                                  e.target.value,
                                )
                              }
                              placeholder="0.00"
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor={`model-stock-${modelIndex}`}>
                            Stock Qty
                          </Label>
                          <Input
                            id={`model-stock-${modelIndex}`}
                            type="number"
                            min="0"
                            value={model.stockQuantity}
                            onChange={(e) =>
                              updateModel(
                                modelIndex,
                                "stockQuantity",
                                e.target.value,
                              )
                            }
                            placeholder="0"
                          />
                        </div>
                      </div>

                      <div>
                        <Label>Model Image</Label>
                        <div className="flex gap-2 mt-2">
                          {model.imagePreviews.length > 0 ? (
                            <div className="relative w-32 h-32 border rounded-md overflow-hidden group">
                              <img
                                src={model.imagePreviews[0]}
                                alt="Model preview"
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removeModelImage(modelIndex, 0)}
                                className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="h-3 w-3" />
                              </button>
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <label className="cursor-pointer bg-white/90 px-3 py-1 rounded-md text-sm font-medium">
                                  Replace
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                      handleModelImageChange(modelIndex, e)
                                    }
                                    className="hidden"
                                  />
                                </label>
                              </div>
                            </div>
                          ) : (
                            <div className="w-32 h-32 border-2 border-dashed rounded-md flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors relative">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                  handleModelImageChange(modelIndex, e)
                                }
                                className="absolute inset-0 opacity-0 cursor-pointer"
                              />
                              <Upload className="h-6 w-6 text-muted-foreground mb-1" />
                              <span className="text-xs text-muted-foreground">
                                Upload
                              </span>
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Single image for this model variant
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addModel}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Model
                </Button>
              </div>
            )}
          </div>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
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
