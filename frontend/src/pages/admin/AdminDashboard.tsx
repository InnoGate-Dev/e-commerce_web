import React, { useState } from "react";
import {
  BarChart3,
  Users,
  Store,
  Package,
  ShoppingCart,
  Tag,
  TrendingUp,
  Settings,
  LucideIcon,
} from "lucide-react";
import AdminOverview from "@/components/admin/AdminOverview";
import AdminUsers from "@/components/admin/AdminUsers";
import AdminSellers from "@/components/admin/AdminSellers";
import AdminProducts from "@/components/admin/AdminProducts";
import AdminOrders from "@/components/admin/AdminOrders";
import AdminPromotions from "@/components/admin/AdminPromotions";
import AdminAnalytics from "@/components/admin/AdminAnalytics";
import AdminSettings from "@/components/admin/AdminSettings";

interface NavItem {
  label: string;
  icon: LucideIcon;
  key: string;
}

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");

  const navItems: NavItem[] = [
    { label: "Overview", icon: BarChart3, key: "overview" },
    { label: "Users", icon: Users, key: "users" },
    { label: "Sellers", icon: Store, key: "sellers" },
    { label: "Products", icon: Package, key: "products" },
    { label: "Orders", icon: ShoppingCart, key: "orders" },
    { label: "Promotions & Ads", icon: Tag, key: "promotions" },
    { label: "Analytics", icon: TrendingUp, key: "analytics" },
    { label: "Settings", icon: Settings, key: "settings" },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return <AdminOverview />;
      case "users":
        return <AdminUsers />;
      case "sellers":
        return <AdminSellers />;
      case "products":
        return <AdminProducts />;
      case "orders":
        return <AdminOrders />;
      case "promotions":
        return <AdminPromotions />;
      case "analytics":
        return <AdminAnalytics />;
      case "settings":
        return <AdminSettings />;
      default:
        return (
          <div>
            <h3 className="text-lg font-medium">Welcome</h3>
            <p>Select an option from the sidebar.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-lg">
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Admin Dashboard
            </h2>
          </div>
          <nav className="mt-6">
            <div className="px-6 space-y-2">
              <button
                onClick={() => setActiveTab("overview")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "overview"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <BarChart3 className="inline w-5 h-5 mr-3" />
                Overview
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "users"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Users className="inline w-5 h-5 mr-3" />
                Users
              </button>
              <button
                onClick={() => setActiveTab("sellers")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "sellers"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Store className="inline w-5 h-5 mr-3" />
                Sellers
              </button>
              <button
                onClick={() => setActiveTab("products")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "products"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Package className="inline w-5 h-5 mr-3" />
                Products
              </button>
              <button
                onClick={() => setActiveTab("orders")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "orders"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <ShoppingCart className="inline w-5 h-5 mr-3" />
                Orders
              </button>
              <button
                onClick={() => setActiveTab("promotions")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "promotions"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Tag className="inline w-5 h-5 mr-3" />
                Promotions & Ads
              </button>
              <button
                onClick={() => setActiveTab("analytics")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "analytics"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <TrendingUp className="inline w-5 h-5 mr-3" />
                Analytics
              </button>
              <button
                onClick={() => setActiveTab("settings")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "settings"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Settings className="inline w-5 h-5 mr-3" />
                Settings
              </button>
            </div>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">{renderContent()}</div>
      </div>
    </div>
  );
};

export default AdminDashboard;
