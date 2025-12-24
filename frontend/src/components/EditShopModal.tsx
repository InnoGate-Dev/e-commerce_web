import { useState, useEffect } from "react";
import { shopApi, Shop } from "@/lib/shopApi";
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
import { X, Upload } from "lucide-react";

interface EditShopModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  shop: Shop;
}

interface FilePreview {
  file: File;
  previewUrl: string;
}

export default function EditShopModal({ open, onClose, onSuccess, shop }: EditShopModalProps) {
  const [formData, setFormData] = useState({
    name: shop.shop_name,
    description: shop.description || "",
    status: shop.status,
  });
  const [loading, setLoading] = useState(false);
  const [logoFile, setLogoFile] = useState<FilePreview | null>(null);
  const [bannerFile, setBannerFile] = useState<FilePreview | null>(null);
  const [currentLogo, setCurrentLogo] = useState(shop.logo || "");
  const [currentBanner, setCurrentBanner] = useState(shop.banner || "");

  useEffect(() => {
    if (shop) {
      setFormData({
        name: shop.shop_name,
        description: shop.description || "",
        status: shop.status,
      });
      setCurrentLogo(shop.logo || "");
      setCurrentBanner(shop.banner || "");
      // Clear any previous file selections
      setLogoFile(null);
      setBannerFile(null);
    }
  }, [shop]);

  const handleFileChange = (field: "logo" | "banner", file: File | null) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10MB");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const filePreview = { file, previewUrl };

    if (field === "logo") {
      // Clean up old preview
      if (logoFile) {
        URL.revokeObjectURL(logoFile.previewUrl);
      }
      setLogoFile(filePreview);
    } else {
      // Clean up old preview
      if (bannerFile) {
        URL.revokeObjectURL(bannerFile.previewUrl);
      }
      setBannerFile(filePreview);
    }
  };

  const handleRemoveFile = (field: "logo" | "banner") => {
    if (field === "logo") {
      if (logoFile) {
        URL.revokeObjectURL(logoFile.previewUrl);
        setLogoFile(null);
      }
    } else {
      if (bannerFile) {
        URL.revokeObjectURL(bannerFile.previewUrl);
        setBannerFile(null);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name?.trim()) {
      toast.error("Shop name is required");
      return;
    }

    try {
      setLoading(true);

      // Create FormData if there are new images to upload
      if (logoFile || bannerFile) {
        const formDataToSend = new FormData();
        formDataToSend.append("name", formData.name);
        formDataToSend.append("description", formData.description);
        formDataToSend.append("status", formData.status);

        if (logoFile) {
          formDataToSend.append("logo", logoFile.file);
        }
        if (bannerFile) {
          formDataToSend.append("banner", bannerFile.file);
        }

        // Use updateShopWithImages endpoint
        await shopApi.updateShopWithImages(shop.id, formDataToSend);
      } else {
        // No new images, just update text fields
        await shopApi.updateShop(shop.id, {
          name: formData.name,
          description: formData.description,
          status: formData.status,
        });
      }

      toast.success("Shop updated successfully");
      
      // Clean up
      if (logoFile) {
        URL.revokeObjectURL(logoFile.previewUrl);
      }
      if (bannerFile) {
        URL.revokeObjectURL(bannerFile.previewUrl);
      }
      
      onSuccess();
    } catch (error: any) {
      console.error("Failed to update shop:", error);
      toast.error(error.response?.data?.message || "Failed to update shop");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleClose = () => {
    // Clean up object URLs
    if (logoFile) {
      URL.revokeObjectURL(logoFile.previewUrl);
    }
    if (bannerFile) {
      URL.revokeObjectURL(bannerFile.previewUrl);
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Shop</DialogTitle>
            <DialogDescription>
              Update your shop details and images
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
                disabled={loading}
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
                disabled={loading}
              />
            </div>

            {/* Logo Section */}
            <div className="grid gap-2">
              <Label>Logo</Label>
              {logoFile ? (
                // Show new logo preview
                <div className="relative w-32 h-32">
                  <img
                    src={logoFile.previewUrl}
                    alt="New logo preview"
                    className="w-full h-full object-cover rounded-md border"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                    onClick={() => handleRemoveFile("logo")}
                    disabled={loading}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : currentLogo ? (
                // Show current logo with option to replace
                <div className="space-y-2">
                  <div className="relative w-32 h-32">
                    <img
                      src={currentLogo}
                      alt="Current logo"
                      className="w-full h-full object-cover rounded-md border"
                    />
                  </div>
                  <Label htmlFor="logo-upload" className="cursor-pointer">
                    <Button type="button" variant="outline" size="sm" asChild>
                      <span>
                        <Upload className="mr-2 h-4 w-4" />
                        Change Logo
                      </span>
                    </Button>
                  </Label>
                  <Input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileChange("logo", e.target.files?.[0] || null)}
                    disabled={loading}
                  />
                </div>
              ) : (
                // No logo at all
                <>
                  <Label htmlFor="logo-upload" className="cursor-pointer">
                    <Button type="button" variant="outline" size="sm" asChild>
                      <span>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Logo
                      </span>
                    </Button>
                  </Label>
                  <Input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileChange("logo", e.target.files?.[0] || null)}
                    disabled={loading}
                  />
                  <p className="text-xs text-muted-foreground">
                    Optional: Upload your shop logo (max 10MB)
                  </p>
                </>
              )}
            </div>

            {/* Banner Section */}
            <div className="grid gap-2">
              <Label>Banner Image</Label>
              {bannerFile ? (
                // Show new banner preview
                <div className="relative w-full h-40">
                  <img
                    src={bannerFile.previewUrl}
                    alt="New banner preview"
                    className="w-full h-full object-cover rounded-md border"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                    onClick={() => handleRemoveFile("banner")}
                    disabled={loading}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : currentBanner ? (
                // Show current banner with option to replace
                <div className="space-y-2">
                  <div className="relative w-full h-40">
                    <img
                      src={currentBanner}
                      alt="Current banner"
                      className="w-full h-full object-cover rounded-md border"
                    />
                  </div>
                  <Label htmlFor="banner-upload" className="cursor-pointer">
                    <Button type="button" variant="outline" size="sm" asChild>
                      <span>
                        <Upload className="mr-2 h-4 w-4" />
                        Change Banner
                      </span>
                    </Button>
                  </Label>
                  <Input
                    id="banner-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileChange("banner", e.target.files?.[0] || null)}
                    disabled={loading}
                  />
                </div>
              ) : (
                // No banner at all
                <>
                  <Label htmlFor="banner-upload" className="cursor-pointer">
                    <Button type="button" variant="outline" size="sm" asChild>
                      <span>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Banner
                      </span>
                    </Button>
                  </Label>
                  <Input
                    id="banner-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileChange("banner", e.target.files?.[0] || null)}
                    disabled={loading}
                  />
                  <p className="text-xs text-muted-foreground">
                    Optional: Upload your shop banner (max 10MB)
                  </p>
                </>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleChange("status", value)}
                disabled={loading}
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
            <Button type="button" variant="outline" onClick={handleClose} disabled={loading}>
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
