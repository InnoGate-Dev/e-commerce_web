import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { toast } from "sonner";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:18081/api';

interface Category {
  id: string;
  name: string;
}

interface AddProductModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  shopId: string;
}

export default function AddProductModal({ open, onClose, onSuccess, shopId }: AddProductModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category_id: "",
    retail_price: "",
    wholesale_price: "",
    min_order_qty: "1",
    images: "",
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchCategories();
    }
  }, [open]);

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await axios.get(`${API_BASE_URL}/categories`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setCategories(response.data || []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Product name is required");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      
      // Prepare product data
      const productData = {
        shop_id: shopId,
        name: formData.name,
        description: formData.description || undefined,
        category_id: formData.category_id ? parseInt(formData.category_id) : undefined,
        retail_price: formData.retail_price ? parseFloat(formData.retail_price) : undefined,
        wholesale_price: formData.wholesale_price ? parseFloat(formData.wholesale_price) : undefined,
        min_order_qty: parseInt(formData.min_order_qty) || 1,
        images: formData.images ? formData.images.split(',').map(img => img.trim()).filter(img => img) : [],
      };

      await axios.post(`${API_BASE_URL}/products`, productData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Product added successfully");
      setFormData({
        name: "",
        description: "",
        category_id: "",
        retail_price: "",
        wholesale_price: "",
        min_order_qty: "1",
        images: "",
      });
      onSuccess();
    } catch (error: any) {
      console.error("Failed to add product:", error);
      toast.error(error.response?.data?.message || "Failed to add product");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
            <DialogDescription>
              Add a product to your shop inventory
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">
                Product Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Enter product name"
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Describe your product"
                rows={3}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category_id}
                onValueChange={(value) => handleChange("category_id", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="retail_price">Retail Price ($)</Label>
                <Input
                  id="retail_price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.retail_price}
                  onChange={(e) => handleChange("retail_price", e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="wholesale_price">Wholesale Price ($)</Label>
                <Input
                  id="wholesale_price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.wholesale_price}
                  onChange={(e) => handleChange("wholesale_price", e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="min_order_qty">
                Minimum Order Quantity <span className="text-destructive">*</span>
              </Label>
              <Input
                id="min_order_qty"
                type="number"
                min="1"
                value={formData.min_order_qty}
                onChange={(e) => handleChange("min_order_qty", e.target.value)}
                placeholder="1"
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="images">Image URLs</Label>
              <Textarea
                id="images"
                value={formData.images}
                onChange={(e) => handleChange("images", e.target.value)}
                placeholder="Enter image URLs separated by commas"
                rows={2}
              />
              <p className="text-xs text-muted-foreground">
                Separate multiple image URLs with commas
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
