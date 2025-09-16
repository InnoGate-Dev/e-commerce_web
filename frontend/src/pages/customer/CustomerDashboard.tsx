import React, { useState } from "react";
import {
  ShoppingCart,
  Heart,
  User,
  MapPin,
  CreditCard,
  Clock,
  Package,
  LogOut,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

// Import customer components
import CustomerOverview from "@/components/customer/CustomerOverview";
import CustomerOrders from "@/components/customer/CustomerOrders";
import CustomerWishlist from "@/components/customer/CustomerWishlist";
import CustomerProfile from "@/components/customer/CustomerProfile";
import CustomerAddresses from "@/components/customer/CustomerAddresses";
import CustomerPayments from "@/components/customer/CustomerPayments";

const CustomerDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    toast({
      title: "Logged out successfully",
      description: "You have been logged out of your account.",
    });
    navigate("/login");
  };

  const handleContinueShopping = () => {
    navigate("/");
  };

  const handleOrderAction = (action: string, orderId: string) => {
    toast({
      title: `${action} successful`,
      description: `${action} completed for order ${orderId}.`,
    });
  };

  const handleAddressAction = (action: string, type: string) => {
    toast({
      title: `${action} address`,
      description: `${type} address has been ${action.toLowerCase()}d.`,
    });
  };

  const handlePaymentAction = (action: string, cardType: string) => {
    toast({
      title: `${action} payment method`,
      description: `${cardType} card has been ${action.toLowerCase()}d.`,
    });
  };

  const handleProfileUpdate = () => {
    toast({
      title: "Profile updated",
      description: "Your profile information has been saved successfully.",
    });
  };

  const recentOrders = [
    {
      id: "#ORD-001",
      date: "2024-01-15",
      restaurant: "Pizza Palace",
      items: "Margherita Pizza, Caesar Salad",
      amount: "$32.50",
      status: "Delivered",
      rating: 5,
    },
    {
      id: "#ORD-002",
      date: "2024-01-14",
      restaurant: "Burger Hub",
      items: "Chicken Burger, Fries",
      amount: "$18.75",
      status: "Delivered",
      rating: 4,
    },
    {
      id: "#ORD-003",
      date: "2024-01-13",
      restaurant: "Sushi Express",
      items: "California Roll, Miso Soup",
      amount: "$24.99",
      status: "In Transit",
      rating: null,
    },
  ];

  const wishlistItems = [
    {
      id: 1,
      name: "Truffle Pasta",
      restaurant: "Italian Bistro",
      price: "$28.99",
      image:
        "https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=100&h=100&fit=crop",
    },
    {
      id: 2,
      name: "Salmon Teriyaki",
      restaurant: "Tokyo Grill",
      price: "$22.50",
      image:
        "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=100&h=100&fit=crop",
    },
  ];

  const stats = [
    { title: "Total Orders", value: "47", icon: ShoppingCart, color: "blue" },
    { title: "Favorite Items", value: "12", icon: Heart, color: "red" },
    { title: "Money Saved", value: "$89.50", icon: CreditCard, color: "green" },
    { title: "Reviews Given", value: "23", icon: Star, color: "yellow" },
  ];

  const addresses = [
    {
      id: 1,
      type: "Home",
      address: "123 Main Street, Apt 4B",
      city: "New York",
      state: "NY",
      zipCode: "10001",
      isDefault: true,
    },
    {
      id: 2,
      type: "Work",
      address: "456 Business Ave, Suite 200",
      city: "New York",
      state: "NY",
      zipCode: "10002",
      isDefault: false,
    },
  ];

  const paymentMethods = [
    {
      id: 1,
      type: "Visa",
      last4: "4242",
      expiryMonth: "12",
      expiryYear: "2025",
      isDefault: true,
    },
    {
      id: 2,
      type: "Mastercard",
      last4: "8888",
      expiryMonth: "08",
      expiryYear: "2026",
      isDefault: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-200/50 sticky top-0 z-50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                My Account
              </h1>
              <p className="text-gray-600 mt-1">
                Welcome back, John! Manage your preferences.
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleContinueShopping}
                className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white shadow-lg"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Continue Shopping
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-200 transition-all duration-200"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-72 bg-white/90 backdrop-blur-sm shadow-xl border-r border-gray-200/50 h-[calc(100vh-80px)]">
          <nav className="p-6">
            <div className="space-y-2">
              <button
                onClick={() => setActiveTab("overview")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === "overview"
                    ? "bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <Package className="w-5 h-5" />
                <span className="font-medium">Overview</span>
              </button>
              <button
                onClick={() => setActiveTab("orders")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === "orders"
                    ? "bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <Clock className="w-5 h-5" />
                <span className="font-medium">Order History</span>
              </button>
              <button
                onClick={() => setActiveTab("wishlist")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === "wishlist"
                    ? "bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <Heart className="w-5 h-5" />
                <span className="font-medium">Wishlist</span>
              </button>
              <button
                onClick={() => setActiveTab("profile")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === "profile"
                    ? "bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <User className="w-5 h-5" />
                <span className="font-medium">Profile</span>
              </button>
              <button
                onClick={() => setActiveTab("addresses")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === "addresses"
                    ? "bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <MapPin className="w-5 h-5" />
                <span className="font-medium">Addresses</span>
              </button>
              <button
                onClick={() => setActiveTab("payments")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === "payments"
                    ? "bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <CreditCard className="w-5 h-5" />
                <span className="font-medium">Payment Methods</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {activeTab === "overview" && (
            <CustomerOverview
              stats={stats}
              recentOrders={recentOrders}
              handleOrderAction={handleOrderAction}
            />
          )}

          {activeTab === "orders" && (
            <CustomerOrders recentOrders={recentOrders} />
          )}

          {activeTab === "wishlist" && (
            <CustomerWishlist wishlistItems={wishlistItems} />
          )}

          {activeTab === "profile" && (
            <CustomerProfile handleProfileUpdate={handleProfileUpdate} />
          )}

          {activeTab === "addresses" && (
            <CustomerAddresses
              addresses={addresses}
              handleAddressAction={handleAddressAction}
            />
          )}

          {activeTab === "payments" && (
            <CustomerPayments
              paymentMethods={paymentMethods}
              handlePaymentAction={handlePaymentAction}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default CustomerDashboard;
