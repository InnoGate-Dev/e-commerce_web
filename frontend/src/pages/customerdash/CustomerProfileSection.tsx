import { useState, useEffect } from "react"
import { profileApi, UserProfile, UpdateProfileRequest } from "@/lib/profileApi"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Switch } from "@/components/ui/switch"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { User, Mail, Phone, Upload, Store, MapPin, Pencil, Trash2 } from "lucide-react"
import { useSellerMode } from "@/contexts/SellerModeContext"
import { SellerModeDialog } from "@/components/SellerModeDialog"
import { useAuth } from "@/contexts/AuthContext"

export default function CustomerProfileSection() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState<UpdateProfileRequest >({})
  const [showSellerDialog, setShowSellerDialog] = useState(false)
  const [pendingSellerMode, setPendingSellerMode] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const { isSellerMode, setSellerMode } = useSellerMode()
  const { getUserId, updateUserData } = useAuth()

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    const userId = getUserId()
    console.log("User ID:", userId)
    if (!userId) {
      toast.error("User not authenticated")
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const data = await profileApi.getUserProfile(userId)
      setProfile(data)
      setFormData({
        name: data.name,
        email: data.email,
        phone: data.phone || "",
        address: data.address || "",
      })
      console.log("Profile data:", data)
      // Sync seller mode from backend
      if (data.is_seller !== undefined) {
        setSellerMode(data.is_seller)
      }
    } catch (error: any) {
      console.error("Failed to fetch profile:", error)
      toast.error(error.message || "Failed to load profile")
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    const userId = getUserId()
    if (!userId) {
      toast.error("User not authenticated")
      return
    }

    try {
      setSaving(true)
      await profileApi.updateProfile(userId, formData)
      toast.success("Profile updated successfully")
      await fetchProfile()
    } catch (error: any) {
      console.error("Failed to update profile:", error)
      toast.error(error.message || "Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const userId = getUserId()
    if (!userId) {
      toast.error("User not authenticated")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB")
      return
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file")
      return
    }

    try {
      setSaving(true)
      const response = await profileApi.uploadProfileImage(userId, file)
      toast.success("Profile image updated successfully")
      
      // Fetch updated profile to get the new image URL
      const updatedProfile = await profileApi.getUserProfile(userId)
      console.log("Updated profile after image upload:", updatedProfile)
      console.log("Profile image URL:", updatedProfile.profile_image)
      setProfile(updatedProfile)
      
      // Update auth context so the image appears in sidebar immediately
      if (updatedProfile.profile_image) {
        updateUserData({ profile_image: updatedProfile.profile_image })
      }
    } catch (error: any) {
      console.error("Failed to upload image:", error)
      toast.error(error.message || "Failed to upload image")
    } finally {
      setSaving(false)
    }
  }


  const handleSellerModeToggle = (checked: boolean) => {
    setPendingSellerMode(checked)
    setShowSellerDialog(true)
  }

  const handleSellerModeConfirm = async () => {
    const userId = getUserId()
    if (!userId) {
      toast.error("User not authenticated")
      setShowSellerDialog(false)
      return
    }

    try {
      setSaving(true)
      // Update backend
      await profileApi.updateProfile(userId, { is_seller: pendingSellerMode })
      
      // Update local context
      setSellerMode(pendingSellerMode)
      setShowSellerDialog(false)
      
      toast.success(
        pendingSellerMode
          ? "Seller mode enabled! Seller tools now visible in the navigation."
          : "Seller mode disabled."
      )
      
      // Refresh profile to get updated data
      await fetchProfile()
    } catch (error: any) {
      console.error("Failed to toggle seller mode:", error)
      toast.error(error.message || "Failed to update seller mode")
      // Revert the pending state since it failed
      setPendingSellerMode(!pendingSellerMode)
    } finally {
      setSaving(false)
    }
  }

  const getInitials = (name: string) => {
    if (!name) return ""
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="space-y-6 animate-fade-scale">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">My Profile</h2>
        <p className="text-muted-foreground">
          Manage your personal information
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Profile Picture */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Picture</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center space-x-6">
          <Avatar className="h-24 w-24">
            <AvatarImage 
              src={profile.profile_image}       
              alt={profile.name}
              onLoad={() => console.log("✅ Profile image loaded successfully:", profile.profile_image)}
              onError={(e) => {
                console.error("❌ Failed to load profile image:", profile.profile_image)
                console.error("Error details:", e)
              }}
            />
            <AvatarFallback className="text-2xl">
              {getInitials(profile.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            {profile.profile_image ? (
              // Show Edit and Delete buttons when image exists
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="profile-image-edit" className="cursor-pointer flex-1">
                    <Button type="button" variant="outline" size="sm" className="w-full" asChild>
                      <span>
                        <Pencil className="mr-2 h-5 w-5" />
                        Change Image
                      </span>
                    </Button>
                  </Label>
                </div>
                <Input
                  id="profile-image-edit"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={saving}
                />
                <p className="text-xs text-muted-foreground">
                  JPG, PNG or GIF (max. 5MB)
                </p>
              </div>
            ) : (
              // Show Upload button when no image exists
              <div>
                <Label htmlFor="profile-image" className="cursor-pointer">
                  <div className="flex items-center space-x-2">
                    <Button type="button" variant="outline" size="sm" asChild>
                      <span>
                        <Upload className="mr-2 h-5 w-5" />
                        Upload Image
                      </span>
                    </Button>
                  </div>
                </Label>
                <Input
                  id="profile-image"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={saving}
                />
                <p className="text-xs text-muted-foreground mt-2">
                  JPG, PNG or GIF (max. 5MB)
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Seller Mode */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="h-5 w-5" />
            Seller Mode
          </CardTitle>
          <CardDescription>
            Enable seller mode to access business management features
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">
                {isSellerMode ? "Seller mode is enabled" : "Seller mode is disabled"}
              </p>
              <p className="text-sm text-muted-foreground">
                {isSellerMode
                  ? "You have access to seller dashboard with product management, orders, analytics, and inventory"
                  : "Enable to manage your products and view your shop performance"}
              </p>
            </div>
            <Switch
              checked={isSellerMode}
              onCheckedChange={handleSellerModeToggle}
              aria-label="Toggle seller mode"
            />
          </div>
        </CardContent>
      </Card>
       </div>
      {/* Profile Information */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="name"
                    value={formData.name || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="pl-10"
                    placeholder="Your name"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="pl-10"
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    value={formData.phone || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="pl-10"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="address"
                    value={formData.address || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    className="pl-10"
                    placeholder="Your full address"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Seller Mode Dialog */}
      <SellerModeDialog
        open={showSellerDialog}
        onOpenChange={setShowSellerDialog}
        onConfirm={handleSellerModeConfirm}
        isEnabling={pendingSellerMode}
      />

  
    </div>
  )
}
