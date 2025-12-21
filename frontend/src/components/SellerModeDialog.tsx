import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Store, Package, BarChart3, Archive } from "lucide-react";

interface SellerModeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isEnabling: boolean;
}

export function SellerModeDialog({
  open,
  onOpenChange,
  onConfirm,
  isEnabling,
}: SellerModeDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {isEnabling ? "Enable Seller Mode?" : "Disable Seller Mode?"}
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-4">
            {isEnabling ? (
              <>
                <p>
                  By enabling seller mode, you'll get access to additional features to manage your business:
                </p>
                <div className="space-y-3 my-4">
                  <div className="flex items-start gap-3">
                    <Package className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium text-foreground">Products Management</p>
                      <p className="text-sm">Create, edit, and manage your product listings</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Store className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium text-foreground">Shop Orders</p>
                      <p className="text-sm">Track and manage orders from your customers</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <BarChart3 className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium text-foreground">Analytics</p>
                      <p className="text-sm">View sales statistics and performance metrics</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Archive className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium text-foreground">Inventory</p>
                      <p className="text-sm">Manage stock levels and track inventory</p>
                    </div>
                  </div>
                </div>
                <p className="text-sm">
                  You can switch back to buyer mode anytime from your profile settings.
                </p>
              </>
            ) : (
              <>
                <p>
                  Disabling seller mode will hide all seller-specific features from your dashboard.
                </p>
                <p className="text-sm">
                  You can re-enable seller mode anytime from your profile settings.
                </p>
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>
            {isEnabling ? "Enable Seller Mode" : "Disable Seller Mode"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
