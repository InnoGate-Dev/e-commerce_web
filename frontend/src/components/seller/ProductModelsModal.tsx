import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Edit, X, Upload, Save } from "lucide-react";

interface ProductModel {
  model_id: string;
  product_id: string;
  model_name?: string;
  model_description?: string;
  model_retail_price?: number;
  model_whole_sale?: number;
  stock_quantity?: number;
  images: string[];
}

interface ProductModelsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  productName: string;
}

export default function ProductModelsModal({ open, onOpenChange, productId, productName }: ProductModelsModalProps) {
  const [models, setModels] = useState<ProductModel[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Form Mode
  const [isAddingMode, setIsAddingMode] = useState(false);
  const [isEditingMode, setIsEditingMode] = useState(false);
  const [editingModelId, setEditingModelId] = useState<string | null>(null);
  
  // Form Fields
  const [modelName, setModelName] = useState("");
  const [description, setDescription] = useState("");
  const [retailPrice, setRetailPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [stockQty, setStockQty] = useState("0");
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [imagesModified, setImagesModified] = useState(false); // Track if user modified images
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && productId) {
      fetchModels();
    }
  }, [open, productId]);

  const fetchModels = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/products/${productId}/models`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const responseData = await response.json();
        console.log("Raw fetchModels response:", responseData);
        
        // Handle wrapped response: {success: true, data: [...]} or direct array
        let modelsData = responseData.data !== undefined ? responseData.data : responseData;
        console.log("Unwrapped models data:", modelsData);
        
        // If data is null or not an array, treat as empty
        if (!modelsData || !Array.isArray(modelsData)) {
          console.log("Models data is null or not an array, using empty array");
          setModels([]);
        } else {
          setModels(modelsData);
        }
      } else {
        toast.error("Failed to load product models");
        setModels([]);
      }
    } catch (error) {
      console.error("Failed to fetch models", error);
      toast.error("Failed to load product models");
      setModels([]);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setImages((prev) => [...prev, ...newFiles]);
      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      setImagePreviews((prev) => [...prev, ...newPreviews]);
      setImagesModified(true); // Mark as modified when adding new images
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const uploadImages = async (): Promise<string[]> => {
    const uploadedUrls: string[] = [];
    const token = localStorage.getItem('authToken');
    for (const image of images) {
      const formData = new FormData();
      formData.append("image", image);
      formData.append("type", "product_model"); 
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/upload`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        if (response.ok) {
          const data = await response.json();
          // Extract URL from response - check both url and URL fields
          const imageUrl = data.url || data.URL || (data.data && (data.data.url || data.data.URL));
          if (imageUrl) {
            uploadedUrls.push(imageUrl);
            console.log("[ProductModelsModal] Uploaded image URL:", imageUrl);
          } else {
            console.error("[ProductModelsModal] No URL in upload response:", data);
            toast.error("Failed to get image URL from upload");
          }
        } else {
          toast.error("Failed to upload model image");
        }
      } catch (error) {
        console.error("Upload error:", error);
        toast.error("Error uploading image");
      }
    }
    console.log("[ProductModelsModal] Total uploaded URLs:", uploadedUrls.length);
    return uploadedUrls;
  };

  const handleAddModel = async () => {
    setSubmitting(true);
    try {
      const token = localStorage.getItem('authToken');
      const imageUrls = await uploadImages();
      
      const payload = {
        product_id: productId,
        model_name: modelName || undefined,
        model_description: description || undefined,
        model_retail_price: retailPrice ? parseFloat(retailPrice) : undefined,
        model_wholesale_price: wholesalePrice ? parseFloat(wholesalePrice) : undefined,
        stock_quantity: parseInt(stockQty),
        images: imageUrls,
      };

      const response = await fetch(`${import.meta.env.VITE_API_URL}/products/${productId}/models`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success("Model added successfully");
        setIsAddingMode(false);
        resetForm();
        fetchModels();
      } else {
        const err = await response.json();
        toast.error(err.error || "Failed to add model");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteModel = async (modelId: string) => {
    if (!confirm("Are you sure you want to delete this model?")) return;
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${import.meta.env.VITE_API_URL}/models/${modelId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
            toast.success("Model deleted");
            fetchModels();
        } else {
            toast.error("Failed to delete model");
        }
    } catch (error) {
        toast.error("Error deleting model");
    }
  };

  const resetForm = () => {
    setModelName("");
    setDescription("");
    setRetailPrice("");
    setWholesalePrice("");
    setStockQty("0");
    setImages([]);
    setImagePreviews([]);
    setExistingImages([]);
    setImagesModified(false);
    setEditingModelId(null);
  };

  const handleEditClick = (model: ProductModel) => {
    setIsAddingMode(false);
    setIsEditingMode(true);
    setEditingModelId(model.model_id);
    setModelName(model.model_name || "");
    setDescription(model.model_description || "");
    setRetailPrice(model.model_retail_price?.toString() || "");
    setWholesalePrice(model.model_whole_sale?.toString() || "");
    setStockQty(model.stock_quantity?.toString() || "0");
    setExistingImages(model.images || []);
    setImages([]);
    setImagePreviews([]);
    setImagesModified(false); // Reset flag when starting edit
  };

  const handleCancelEdit = () => {
    setIsEditingMode(false);
    setIsAddingMode(false);
    resetForm();
  };

  const handleUpdateModel = async () => {
    if (!editingModelId) return;
    
    setSubmitting(true);
    try {
      const token = localStorage.getItem('authToken');
      
      const payload: any = {
        model_name: modelName || undefined,
        model_description: description || undefined,
        model_retail_price: retailPrice ? parseFloat(retailPrice) : undefined,
        model_wholesale_price: wholesalePrice ? parseFloat(wholesalePrice) : undefined,
        stock_quantity: parseInt(stockQty),
      };
      
      // Only include images field if user actually modified images
      if (imagesModified) {
        // Upload new images if any
        let newImageUrls: string[] = [];
        if (images.length > 0) {
          newImageUrls = await uploadImages();
        }
        
        // Combine existing and new images
        const allImages = [...existingImages, ...newImageUrls];
        payload.images = allImages;
      }
      // If imagesModified is false, don't send images field at all to preserve existing images

      const response = await fetch(`${import.meta.env.VITE_API_URL}/models/${editingModelId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success("Model updated successfully");
        setIsEditingMode(false);
        resetForm();
        fetchModels();
      } else {
        const err = await response.json();
        toast.error(err.error || "Failed to update model");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  const removeExistingImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
    setImagesModified(true); // Mark as modified when removing existing image
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-center mr-8">
            <div>
                <DialogTitle>Manage Models: {productName}</DialogTitle>
                <DialogDescription>Add different variations/models for this product.</DialogDescription>
            </div>
        {!isAddingMode && !isEditingMode && (
          <Button onClick={() => setIsAddingMode(true)} size="sm">
              <Plus className="mr-2 h-4 w-4" /> Add Model
          </Button>
        )}
      </div>
    </DialogHeader>

    {(isAddingMode || isEditingMode) && (
      <div className="bg-muted/30 p-4 rounded-lg border mb-4">
         <h3 className="font-semibold mb-3">{isEditingMode ? "Edit Model" : "New Model Details"}</h3>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label>Model Name</Label>
                <Input 
                    value={modelName} 
                    onChange={(e) => setModelName(e.target.value)} 
                    placeholder="e.g. Red XL, Blue Medium"
                />
            </div>
            <div className="space-y-2">
                <Label>Description</Label>
                <Input 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)} 
                    placeholder="Additional details"
                />
            </div>
            <div className="grid grid-cols-3 gap-2">
                <div className="space-y-2">
                    <Label>Retail Price</Label>
                    <Input 
                        type="number" step="0.01"
                        value={retailPrice} 
                        onChange={(e) => setRetailPrice(e.target.value)}
                        placeholder="Optional override"
                     />
                </div>
                 <div className="space-y-2">
                    <Label>Wholesale Price</Label>
                    <Input 
                        type="number" step="0.01"
                        value={wholesalePrice} 
                        onChange={(e) => setWholesalePrice(e.target.value)}
                        placeholder="Optional override"
                     />
                </div>
                 <div className="space-y-2">
                    <Label>Stock Qty</Label>
                    <Input 
                        type="number" step="1"
                        value={stockQty} 
                        onChange={(e) => setStockQty(e.target.value)}
                        placeholder="0"
                     />
                </div>
            </div>
         </div>
         
         <div className="mt-4">
            <Label>Model Images</Label>
            <div className="flex flex-wrap gap-2 mt-2">
                {/* Existing images (only in edit mode) */}
                {isEditingMode && existingImages.map((src, idx) => (
                    <div key={`existing-${idx}`} className="relative w-16 h-16 border rounded">
                         <img src={src} className="w-full h-full object-cover" alt="Model" />
                         <button 
                            type="button"
                            onClick={() => removeExistingImage(idx)} 
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
                            aria-label="Remove image"
                         >
                            <X className="h-3 w-3" />
                         </button>
                    </div>
                ))}
                {/* New images being added */}
                {imagePreviews.map((src, idx) => (
                    <div key={`new-${idx}`} className="relative w-16 h-16 border rounded">
                         <img src={src} className="w-full h-full object-cover" alt="Preview" />
                         <button 
                            type="button"
                            onClick={() => removeImage(idx)} 
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
                            aria-label="Remove image"
                         >
                            <X className="h-3 w-3" />
                         </button>
                    </div>
                ))}
                <label className="w-16 h-16 border border-dashed rounded flex items-center justify-center cursor-pointer hover:bg-muted" aria-label="Upload images">
                    <Upload className="h-4 w-4 text-muted-foreground" />
                    <input 
                        type="file" 
                        multiple 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleImageChange}
                        aria-label="Upload model images"
                    />
                </label>
                </div>
             </div>

             <div className="flex justify-end gap-2 mt-4">
                <Button variant="ghost" onClick={handleCancelEdit}>Cancel</Button>
                <Button onClick={isEditingMode ? handleUpdateModel : handleAddModel} disabled={submitting || (!modelName && !description)}>
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4 mr-2" /> {isEditingMode ? "Update" : "Save"} Model</>}
                </Button>
             </div>
          </div>
        )}

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Retail Price</TableHead>
                <TableHead>Wholesale</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                    <TableCell colSpan={7} className="text-center h-24">Loading models...</TableCell>
                </TableRow>
              ) : models.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">No models found. Add one above.</TableCell>
                </TableRow>
              ) : (
                models.map((model) => (
                  <TableRow key={model.model_id}>
                    <TableCell>
                        {model.images && model.images.length > 0 ? (
                            <img src={model.images[0]} alt="Model" className="w-10 h-10 object-cover rounded" />
                        ) : (
                            <div className="w-10 h-10 bg-muted rounded flex items-center justify-center text-xs">No Img</div>
                        )}
                    </TableCell>
                    <TableCell className="font-medium">{model.model_name || "-"}</TableCell>
                    <TableCell>{model.model_description || "-"}</TableCell>
                    <TableCell>{model.model_retail_price ? `$${model.model_retail_price}` : "-"}</TableCell>
                    <TableCell>{model.model_whole_sale ? `$${model.model_whole_sale}` : "-"}</TableCell>
                    <TableCell>{model.stock_quantity ?? 0}</TableCell>
                    <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditClick(model)}>
                              <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteModel(model.model_id)}>
                              <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
