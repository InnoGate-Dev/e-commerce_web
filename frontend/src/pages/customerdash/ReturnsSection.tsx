import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RotateCcw, Upload, Package } from "lucide-react"
import { toast } from "sonner"

export default function ReturnsSection() {
  const returns = [
    {
      id: 1,
      orderId: "ORD-2024-003",
      productName: "Smart Watch Series 8",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop",
      reason: "Product not as described",
      requestDate: "2024-11-28",
      status: "Processing",
      refundAmount: 399.99,
    },
  ]

  const handleInitiateReturn = () => {
    toast.info("Return request feature coming soon")
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "approved":
        return "bg-green-500"
      case "processing":
        return "bg-yellow-500"
      case "rejected":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  return (
    <div className="space-y-6 animate-fade-scale">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Returns & Refunds</h2>
          <p className="text-muted-foreground">
            Manage your return requests and track refunds
          </p>
        </div>
        <Button onClick={handleInitiateReturn}>
          <RotateCcw className="h-4 w-4 mr-2" />
          Initiate Return
        </Button>
      </div>

      {returns.length === 0 ? (
        <Card>
          <CardContent className="text-center py-16">
            <Package className="h-16 w-16 mx-auto mb-4 opacity-50 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No return requests</h3>
            <p className="text-muted-foreground mb-6">
              You haven't requested any returns yet
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {returns.map((returnItem) => (
            <Card key={returnItem.id}>
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <img
                    src={returnItem.image}
                    alt={returnItem.productName}
                    className="w-24 h-24 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-lg mb-1">{returnItem.productName}</h3>
                        <p className="text-sm text-muted-foreground">Order #{returnItem.orderId}</p>
                      </div>
                      <Badge className={getStatusColor(returnItem.status)}>
                        {returnItem.status}
                      </Badge>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 mt-4 mb-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Reason</p>
                        <p className="font-medium">{returnItem.reason}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Request Date</p>
                        <p className="font-medium">{new Date(returnItem.requestDate).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Refund Amount</p>
                        <p className="font-medium">${returnItem.refundAmount.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                      <Button variant="outline" size="sm">
                        <Upload className="h-4 w-4 mr-1" />
                        Upload Photos
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg">Return Policy</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>• Returns accepted within 30 days of delivery</p>
          <p>• Items must be unused and in original packaging</p>
          <p>• Refunds processed within 5-7 business days after approval</p>
          <p>• Return shipping costs may apply</p>
        </CardContent>
      </Card>
    </div>
  )
}
