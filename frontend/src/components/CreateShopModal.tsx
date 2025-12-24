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
import { X } from "lucide-react";

interface CreateShopModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface FilePreview {
  file: File;
  previewUrl: string;
}

export default function CreateShopModal({
  open,
  onClose,
  onSuccess,
}: CreateShopModalProps) {
  const [formData, setFormData] = useState<CreateShopRequest>({
    name: "",
    description: "",
    logo: "",
    banner: "",
  });
  const [loading, setLoading] = useState(false);
  const [logoFile, setLogoFile] = useState<FilePreview | null>(null);
  const [bannerFile, setBannerFile] = useState<FilePreview | null>(null);

  const handleFileChange = (field: "logo" | "banner", file: File | null) => {
    if (!file) {
      // Remove file
      if (field === "logo") {
        setLogoFile(null);
        setFormData((prev) => ({ ...prev, logo: "" }));
      } else {
        setBannerFile(null);
        setFormData((prev) => ({ ...prev, banner: "" }));
      }
      return;
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const filePreview = { file, previewUrl };

    if (field === "logo") {
      setLogoFile(filePreview);
      // Store filename or prepare for upload
      setFormData((prev) => ({ ...prev, logo: file.name }));
    } else {
      setBannerFile(filePreview);
      setFormData((prev) => ({ ...prev, banner: file.name }));
    }
  };

  const handleRemoveFile = (field: "logo" | "banner") => {
    if (field === "logo") {
      if (logoFile) {
        URL.revokeObjectURL(logoFile.previewUrl);
      }
      setLogoFile(null);
      setFormData((prev) => ({ ...prev, logo: "" }));
    } else {
      if (bannerFile) {
        URL.revokeObjectURL(bannerFile.previewUrl);
      }
      setBannerFile(null);
      setFormData((prev) => ({ ...prev, banner: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Shop name is required");
      return;
    }

    try {
      setLoading(true);

      // If you need to upload files, create FormData
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("description", formData.description);

      if (logoFile) {
        formDataToSend.append("logo", logoFile.file);
      }
      if (bannerFile) {
        formDataToSend.append("banner", bannerFile.file);
      }

      // Update your API call to handle FormData
      await shopApi.createShop(formDataToSend); // Update your API to accept FormData

      toast.success("Shop created successfully");

      // Reset form
      setFormData({ name: "", description: "", logo: "", banner: "" });
      if (logoFile) {
        URL.revokeObjectURL(logoFile.previewUrl);
        setLogoFile(null);
      }
      if (bannerFile) {
        URL.revokeObjectURL(bannerFile.previewUrl);
        setBannerFile(null);
      }

      onSuccess();
      onClose();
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

  // Clean up object URLs on unmount
  const handleClose = () => {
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
                disabled={loading}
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
                disabled={loading}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="logo">Logo</Label>
              {logoFile ? (
                <div className="relative w-32 h-32">
                  <img
                    src={logoFile.previewUrl}
                    alt="Logo preview"
                    className="w-full h-full object-cover rounded-md"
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
              ) : (
                <>
                  <Input
                    id="logo"
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileChange("logo", e.target.files?.[0] || null)
                    }
                    disabled={loading}
                  />
                  <p className="text-xs text-muted-foreground">
                    Optional: Upload your shop logo (max 5MB)
                  </p>
                </>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="banner">Banner Image</Label>
              {bannerFile ? (
                <div className="relative w-full h-40">
                  <img
                    src={bannerFile.previewUrl}
                    alt="Banner preview"
                    className="w-full h-full object-cover rounded-md"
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
              ) : (
                <>
                  <Input
                    id="banner"
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileChange("banner", e.target.files?.[0] || null)
                    }
                    disabled={loading}
                  />
                  <p className="text-xs text-muted-foreground">
                    Optional: Upload your shop banner (max 5MB)
                  </p>
                </>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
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
