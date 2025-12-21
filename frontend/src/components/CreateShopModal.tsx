import { useState } from "react";
import { shopApi, CreateShopRequest } from "@/lib/shopApi";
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
import { toast } from "sonner";

interface CreateShopModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateShopModal({ open, onClose, onSuccess }: CreateShopModalProps) {
  const [formData, setFormData] = useState<CreateShopRequest>({
    name: "",
    description: "",
    logo: "",
    banner: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Shop name is required");
      return;
    }

    try {
      setLoading(true);
      await shopApi.createShop(formData);
      toast.success("Shop created successfully");
      setFormData({ name: "", description: "", logo: "", banner: "" });
      onSuccess();
    } catch (error: any) {
      console.error("Failed to create shop:", error);
      toast.error(error.response?.data?.message || "Failed to create shop");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof CreateShopRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Shop</DialogTitle>
            <DialogDescription>
              Fill in the details to create your virtual shop
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">
                Shop Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Enter shop name"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Describe your shop"
                rows={3}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="logo">Logo URL</Label>
              <Input
                id="logo"
                value={formData.logo}
                onChange={(e) => handleChange("logo", e.target.value)}
                placeholder="https://example.com/logo.png"
                type="url"
              />
              <p className="text-xs text-muted-foreground">
                Optional: Provide a URL for your shop logo
              </p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="banner">Banner URL</Label>
              <Input
                id="banner"
                value={formData.banner}
                onChange={(e) => handleChange("banner", e.target.value)}
                placeholder="https://example.com/banner.png"
                type="url"
              />
              <p className="text-xs text-muted-foreground">
                Optional: Provide a URL for your shop banner
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Shop"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
