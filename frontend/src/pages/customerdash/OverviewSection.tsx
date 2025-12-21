import { useCart } from "@/contexts/CartContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Package, Heart, Star, TrendingUp, Gift } from "lucide-react"
import { useNavigate } from "react-router-dom"

export default function OverviewSection() {
  const { getTotalItems, getTotalPrice } = useCart()
  const navigate = useNavigate()

  // Mock data for demonstration
  const stats = {
    pendingOrders: 2,
    totalOrders: 15,
    wishlistItems: 8,
    reviewsPending: 3,
  }

  const recentOrders = [
    {
      id: "ORD-2024-001",
      productName: "Premium Wireless Headphones",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop",
      status: "Shipped",
      totalPrice: 199.99,
      orderDate: "2024-12-01",
    },
    {
      id: "ORD-2024-002",
      productName: "Smart Watch Series 8",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop",
      status: "Processing",
      totalPrice: 399.99,
      orderDate: "2024-12-03",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "bg-green-500"
      case "shipped":
        return "bg-blue-500"
      case "processing":
        return "bg-yellow-500"
      case "pending":
        return "bg-orange-500"
      default:
        return "bg-gray-500"
    }
  }

  return (
    <div className="space-y-6 animate-fade-scale">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-8">
        <h1 className="text-3xl luxury-heading mb-2">Welcome Back!</h1>
        <p className="text-blue-100 body-text">
          Manage your orders, wishlist, and account settings all in one place
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate("/user/dashboard?section=cart")}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shopping Cart</CardTitle>
            <ShoppingCart className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTotalItems()}</div>
            <p className="text-xs text-muted-foreground">
              ${getTotalPrice().toFixed(2)} total
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate("/user/dashboard?section=orders")}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <Package className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingOrders}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalOrders} total orders
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate("/user/dashboard?section=wishlist")}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Wishlist</CardTitle>
            <Heart className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.wishlistItems}</div>
            <p className="text-xs text-muted-foreground">
              saved items
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate("/user/dashboard?section=reviews")}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reviews Pending</CardTitle>
            <Star className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.reviewsPending}</div>
            <p className="text-xs text-muted-foreground">
              awaiting your review
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Recent Orders
          </CardTitle>
          <CardDescription>Your latest order activity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <img
                  src={order.image}
                  alt={order.productName}
                  className="w-16 h-16 object-cover rounded-md"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium">{order.productName}</p>
                    <Badge className={getStatusColor(order.status)} variant="secondary">
                      {order.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Order #{order.id} • {order.orderDate}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-lg">${order.totalPrice.toFixed(2)}</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Track Order
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <Button
            variant="link"
            className="w-full mt-4"
            onClick={() => navigate("/user/dashboard?section=orders")}
          >
            View All Orders →
          </Button>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate("/productshowcase")}>
          <CardContent className="p-6 text-center">
            <TrendingUp className="h-12 w-12 mx-auto mb-3 text-blue-600" />
            <h3 className="font-semibold mb-1">Shop New Arrivals</h3>
            <p className="text-sm text-muted-foreground">Discover latest products</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate("/user/dashboard?section=vouchers")}>
          <CardContent className="p-6 text-center">
            <Gift className="h-12 w-12 mx-auto mb-3 text-purple-600" />
            <h3 className="font-semibold mb-1">My Vouchers</h3>
            <p className="text-sm text-muted-foreground">View available deals</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate("/user/dashboard?section=help")}>
          <CardContent className="p-6 text-center">
            <Star className="h-12 w-12 mx-auto mb-3 text-green-600" />
            <h3 className="font-semibold mb-1">Need Help?</h3>
            <p className="text-sm text-muted-foreground">Contact support</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
