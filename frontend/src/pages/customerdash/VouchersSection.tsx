import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Gift, Tag, Copy, ExternalLink } from "lucide-react"
import { toast } from "sonner"

export default function VouchersSection() {
  const vouchers = [
    {
      id: 1,
      code: "SAVE20",
      discount: "20% OFF",
      description: "Get 20% off on orders above $50",
      expiryDate: "2024-12-31",
      minSpend: 50,
      status: "active",
    },
    {
      id: 2,
      code: "FREESHIP",
      discount: "Free Shipping",
      description: "Free shipping on all orders",
      expiryDate: "2024-12-25",
      minSpend: 0,
      status: "active",
    },
    {
      id: 3,
      code: "WINTER15",
      discount: "15% OFF",
      description: "Winter sale - 15% off fashion items",
      expiryDate: "2024-12-20",
      minSpend: 30,
      status: "used",
    },
  ]

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    toast.success("Voucher code copied!")
  }

  const handleApplyVoucher = (code: string) => {
    toast.success(`Voucher ${code} applied! Redirecting to cart...`)
  }

  return (
    <div className="space-y-6 animate-fade-scale">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">My Vouchers</h2>
        <p className="text-muted-foreground">
          Save more with exclusive vouchers and promo codes
        </p>
      </div>

      <div className="grid gap-4">
        {vouchers.filter(v => v.status === "active").map((voucher) => (
          <Card key={voucher.id} className="overflow-hidden border-2 border-dashed border-primary">
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row">
                <div className="bg-gradient-to-br from-blue-500 to-purple-600 text-white p-6 md:w-1/3 flex flex-col items-center justify-center">
                  <Gift className="h-12 w-12 mb-2" />
                  <p className="text-2xl font-bold">{voucher.discount}</p>
                </div>
                <div className="flex-1 p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{voucher.description}</h3>
                      <p className="text-sm text-muted-foreground">
                        Min. spend: ${voucher.minSpend} • Valid until {new Date(voucher.expiryDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-4">
                    <code className="px-4 py-2 bg-muted rounded font-mono font-semibold">
                      {voucher.code}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyCode(voucher.code)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button onClick={() => handleApplyVoucher(voucher.code)}>
                    Apply to Cart
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {vouchers.filter(v => v.status === "used").length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Used Vouchers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {vouchers.filter(v => v.status === "used").map((voucher) => (
                <div key={voucher.id} className="flex items-center justify-between p-3 border rounded">
                  <div>
                    <p className="font-medium">{voucher.code}</p>
                    <p className="text-sm text-muted-foreground">{voucher.description}</p>
                  </div>
                  <Badge variant="secondary">Used</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
