import React, { useEffect, useState } from "react";
import { cartApi } from "@/lib/cartApi";
import { useAuth } from "@/contexts/AuthContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart,
  Package,
  Heart,
  Star,
  TrendingUp,
  Gift,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function OverviewSection() {
  const { isAuthenticated } = useAuth();
  const [cartTotals, setCartTotals] = useState({ totalItems: 0, totalPrice: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCartTotals = async () => {
      if (isAuthenticated) {
        try {
          const data = await cartApi.getCart();
          setCartTotals({
            totalItems: data.total_items || 0,
            totalPrice: data.total_price || 0,
          });
        } catch (error) {
          console.error("Failed to fetch cart totals:", error);
        }
      }
    };
    fetchCartTotals();
  }, [isAuthenticated]);

  // Mock data for demonstration
  const stats = {
    pendingOrders: 2,
    totalOrders: 15,
    wishlistItems: 8,
    reviewsPending: 3,
  };

  const recentOrders = [
    {
      id: "ORD-2024-001",
      productName: "Premium Wireless Headphones",
      image:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop",
      status: "Shipped",
      totalPrice: 199.99,
      orderDate: "2024-12-01",
    },
    {
      id: "ORD-2024-002",
      productName: "Smart Watch Series 8",
      image:
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop",
      status: "Processing",
      totalPrice: 399.99,
      orderDate: "2024-12-03",
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "bg-green-500";
      case "shipped":
        return "bg-blue-500";
      case "processing":
        return "bg-yellow-500";
      case "pending":
        return "bg-orange-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="space-y-6 animate-fade-scale">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-8">
        <h1 className="text-3xl luxury-heading mb-2">Welcome Back!</h1>
        <p className="text-blue-100 body-text">
          Manage your, orders and account settings all in one place
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card
          className="hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => navigate("/user/dashboard?section=cart")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">To Pay</CardTitle>
            <ShoppingCart className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cartTotals.totalItems}</div>
            <p className="text-xs text-muted-foreground">
              ${cartTotals.totalPrice.toFixed(2)} total
            </p>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => navigate("/user/dashboard?section=orders")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">To Ship</CardTitle>
            <Package className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingOrders}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalOrders} total orders
            </p>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => navigate("/user/dashboard?section=wishlist")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">To Receive</CardTitle>
            <Heart className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.wishlistItems}</div>
            <p className="text-xs text-muted-foreground">saved items</p>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => navigate("/user/dashboard?section=reviews")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">To Review</CardTitle>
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
            {recentOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Package className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Recent Orders</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  You haven't placed any orders yet. Start shopping to see your orders here!
                </p>
                <Button onClick={() => navigate("/")}>
                  Start Shopping
                </Button>
              </div>
            ) : (
              recentOrders.map((order) => (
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
                      <Badge
                        className={getStatusColor(order.status)}
                        variant="secondary"
                      >
                        {order.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Order #{order.id} • {order.orderDate}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lg">
                      ${order.totalPrice.toFixed(2)}
                    </p>
                    <Button variant="outline" size="sm" className="mt-2">
                      Track Order
                    </Button>
                  </div>
                  
                </div>
              ))
            )}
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
    </div>
  );
}
