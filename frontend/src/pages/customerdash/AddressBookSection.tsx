import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { MapPin, Edit, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import { profileApi, UserProfile } from "@/lib/profileApi"
import { useAuth } from "@/contexts/AuthContext"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

export default function AddressBookSection() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [saving, setSaving] = useState(false)
  const [addressInput, setAddressInput] = useState("")

  const { getUserId } = useAuth()

  const fetchProfile = async () => {
    const userId = getUserId()
    if (!userId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const data = await profileApi.getUserProfile(userId)
      setProfile(data)
      setAddressInput(data.address || "")
    } catch (error: any) {
      console.error("Failed to fetch profile:", error)
      toast.error(error.message || "Failed to load address")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  const handleEdit = () => {
    setAddressInput(profile?.address || "")
    setShowDialog(true)
  }

  const handleSave = async () => {
    const userId = getUserId()
    if (!userId) {
      toast.error("User not authenticated")
      return
    }

    if (!addressInput.trim()) {
      toast.error("Address cannot be empty")
      return
    }

    try {
      setSaving(true)
      await profileApi.updateProfile(userId, { address: addressInput })
      toast.success("Address updated successfully")
      setShowDialog(false)
      await fetchProfile()
    } catch (error: any) {
      console.error("Failed to update address:", error)
      toast.error(error.message || "Failed to update address")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-scale">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Address Book</h2>
          <p className="text-muted-foreground">
            Manage your shipping and billing address
          </p>
        </div>
      </div>

      {!profile?.address ? (
        <Card>
          <CardContent className="text-center py-16">
            <MapPin className="h-16 w-16 mx-auto mb-4 opacity-50 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No address saved</h3>
            <p className="text-muted-foreground mb-6">
              Add your address to make checkout faster
            </p>
            <Button onClick={handleEdit}>
              Add Address
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-2 border-primary">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">Primary</Badge>
                    <Badge className="bg-green-500 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Default
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-lg">{profile.name}</h3>
                </div>
                <MapPin className="h-5 w-5 text-muted-foreground" />
              </div>

              <div className="space-y-1 text-sm text-muted-foreground mb-4">
                <p className="whitespace-pre-wrap">{profile.address}</p>
                {profile.phone && <p className="pt-2 font-medium text-foreground">{profile.phone}</p>}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={handleEdit}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Address
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Edit Address Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{profile?.address ? "Edit Address" : "Add Address"}</DialogTitle>
            <DialogDescription>
              {profile?.address ? "Update your shipping address" : "Add a new shipping address"}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="address">Full Address *</Label>
              <Input
                id="address"
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                placeholder="Enter your full address"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save Address"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
