import { useState, useEffect } from "react";
import { shopApi, Shop, UpdateShopRequest } from "@/lib/shopApi";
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

interface EditShopModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  shop: Shop;
}

export default function EditShopModal({ open, onClose, onSuccess, shop }: EditShopModalProps) {
  const [formData, setFormData] = useState<UpdateShopRequest>({
    name: shop.shop_name,
    description: shop.description || "",
    logo: shop.logo || "",
    banner: shop.banner || "",
    status: shop.status,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (shop) {
      setFormData({
        name: shop.shop_name,
        description: shop.description || "",
        logo: shop.logo || "",
        banner: shop.banner || "",
        status: shop.status,
      });
    }
  }, [shop]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name?.trim()) {
      toast.error("Shop name is required");
      return;
    }

    try {
      setLoading(true);
      await shopApi.updateShop(shop.id, formData);
      toast.success("Shop updated successfully");
      onSuccess();
    } catch (error: any) {
      console.error("Failed to update shop:", error);
      toast.error(error.response?.data?.message || "Failed to update shop");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof UpdateShopRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Shop</DialogTitle>
            <DialogDescription>
              Update your shop details
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">
                Shop Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name || ""}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Enter shop name"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description || ""}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Describe your shop"
                rows={3}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="logo">Logo URL</Label>
              <Input
                id="logo"
                value={formData.logo || ""}
                onChange={(e) => handleChange("logo", e.target.value)}
                placeholder="https://example.com/logo.png"
                type="url"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="banner">Banner URL</Label>
              <Input
                id="banner"
                value={formData.banner || ""}
                onChange={(e) => handleChange("banner", e.target.value)}
                placeholder="https://example.com/banner.png"
                type="url"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleChange("status", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Update Shop"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
