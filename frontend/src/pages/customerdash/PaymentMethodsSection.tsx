import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CreditCard, Plus, Trash2, CheckCircle2, Shield } from "lucide-react"
import { toast } from "sonner"

export default function PaymentMethodsSection() {
  const [paymentMethods] = useState([
    {
      id: 1,
      type: "Visa",
      last4: "4242",
      expiryDate: "12/25",
      isDefault: true,
      holderName: "John Doe",
    },
    {
      id: 2,
      type: "Mastercard",
      last4: "8888",
      expiryDate: "09/26",
      isDefault: false,
      holderName: "John Doe",
    },
  ])

  const handleAddNew = () => {
    toast.info("This feature will redirect to secure payment setup")
  }

  const handleRemove = (id: number) => {
    toast.success("Payment method removed")
  }

  return (
    <div className="space-y-6 animate-fade-scale">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Payment Methods</h2>
          <p className="text-muted-foreground">
            Manage your saved payment methods
          </p>
        </div>
        <Button onClick={handleAddNew}>
          <Plus className="h-4 w-4 mr-2" />
          Add New Card
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {paymentMethods.map((method) => (
          <Card key={method.id} className={method.isDefault ? "border-2 border-primary" : ""}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                    <CreditCard className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold">{method.type} •••• {method.last4}</p>
                    <p className="text-sm text-muted-foreground">Expires {method.expiryDate}</p>
                  </div>
                </div>
                {method.isDefault && (
                  <Badge className="bg-green-500 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Default
                  </Badge>
                )}
              </div>

              <p className="text-sm text-muted-foreground mb-4">{method.holderName}</p>

              <div className="flex gap-2">
                {!method.isDefault && (
                  <Button variant="outline" size="sm" className="flex-1">
                    Set as Default
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={() => handleRemove(method.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <Shield className="h-10 w-10 text-blue-600" />
            <div>
              <h3 className="font-semibold mb-1">Secure Payment Processing</h3>
              <p className="text-sm text-muted-foreground">
                Your payment information is encrypted and securely stored using industry-leading technology
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
