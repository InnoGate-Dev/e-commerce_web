import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Edit, X, Upload, Save } from "lucide-react";

interface ProductModel {
  model_id: string;
  product_id: string;
  model_description: string;
  model_retail_price: number;
  model_whole_sale: number;
  images: string[];
}

interface ProductModelsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  productName: string;
}

export default function ProductModelsModal({ open, onOpenChange, productId, productName }: ProductModelsModalProps) {
  const { token } = useAuth();
  const [models, setModels] = useState<ProductModel[]>([]);
  const [loading, setLoading] = useState(false);
  
  // New Model Form State
  const [isAddingMode, setIsAddingMode] = useState(false);
  const [description, setDescription] = useState("");
  const [retailPrice, setRetailPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && productId) {
      fetchModels();
    }
  }, [open, productId]);

  const fetchModels = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/products/${productId}/models`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setModels(data || []);
      }
    } catch (error) {
      console.error("Failed to fetch models", error);
      toast.error("Failed to load product models");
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
    for (const image of images) {
      const formData = new FormData();
      formData.append("image", image);
      formData.append("type", "product"); 
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/upload`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        if (response.ok) {
          const data = await response.json();
          uploadedUrls.push(data.url);
        }
      } catch (error) {
        console.error("Upload error:", error);
      }
    }
    return uploadedUrls;
  };

  const handleAddModel = async () => {
    if (!description) {
        toast.error("Model description is required");
        return;
    }
    setSubmitting(true);
    try {
      const imageUrls = await uploadImages();
      
      const payload = {
        product_id: productId,
        model_description: description,
        model_retail_price: retailPrice ? parseFloat(retailPrice) : undefined,
        model_wholesale_price: wholesalePrice ? parseFloat(wholesalePrice) : undefined,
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
    setDescription("");
    setRetailPrice("");
    setWholesalePrice("");
    setImages([]);
    setImagePreviews([]);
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
            {!isAddingMode && (
                <Button onClick={() => setIsAddingMode(true)} size="sm">
                    <Plus className="mr-2 h-4 w-4" /> Add Model
                </Button>
            )}
          </div>
        </DialogHeader>

        {isAddingMode && (
          <div className="bg-muted/30 p-4 rounded-lg border mb-4">
             <h3 className="font-semibold mb-3">New Model Details</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Description *</Label>
                    <Input 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)} 
                        placeholder="e.g. Red Color, XL Size"
                    />
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                        <Label>Retail Price</Label>
                        <Input 
                            type="number" step="0.01"
                            value={retailPrice} 
                            onChange={(e) => setRetailPrice(e.target.value)}
                            placeholder="Overwrite product price"
                         />
                    </div>
                     <div className="space-y-2">
                        <Label>Wholesale Price</Label>
                        <Input 
                            type="number" step="0.01"
                            value={wholesalePrice} 
                            onChange={(e) => setWholesalePrice(e.target.value)}
                            placeholder="Overwrite product price"
                         />
                    </div>
                </div>
             </div>
             
             <div className="mt-4">
                <Label>Model Images</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                    {imagePreviews.map((src, idx) => (
                        <div key={idx} className="relative w-16 h-16 border rounded">
                             <img src={src} className="w-full h-full object-cover" />
                             <button onClick={() => removeImage(idx)} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5">
                                <X className="h-3 w-3" />
                             </button>
                        </div>
                    ))}
                    <label className="w-16 h-16 border border-dashed rounded flex items-center justify-center cursor-pointer hover:bg-muted">
                        <Upload className="h-4 w-4 text-muted-foreground" />
                        <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageChange} />
                    </label>
                </div>
             </div>

             <div className="flex justify-end gap-2 mt-4">
                <Button variant="ghost" onClick={() => { setIsAddingMode(false); resetForm(); }}>Cancel</Button>
                <Button onClick={handleAddModel} disabled={submitting}>
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4 mr-2" /> Save Model</>}
                </Button>
             </div>
          </div>
        )}

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Retail Price</TableHead>
                <TableHead>Wholesale</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24">Loading models...</TableCell>
                </TableRow>
              ) : models.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">No models found. Add one above.</TableCell>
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
                    <TableCell className="font-medium">{model.model_description}</TableCell>
                    <TableCell>{model.model_retail_price ? `$${model.model_retail_price}` : "-"}</TableCell>
                    <TableCell>{model.model_whole_sale ? `$${model.model_whole_sale}` : "-"}</TableCell>
                    <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteModel(model.model_id)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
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
