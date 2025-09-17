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
  ChevronLeft,
  Menu,
} from "lucide-react";
import AdminOverview from "@/components/admin/AdminOverview";
import AdminUsers from "@/components/admin/AdminUsers";
import AdminSellers from "@/components/admin/AdminSellers";
import AdminProducts from "@/components/admin/AdminProducts";
import AdminOrders from "@/components/admin/AdminOrders";
import AdminPromotions from "@/components/admin/AdminPromotions";
import AdminAnalytics from "@/components/admin/AdminAnalytics";
import AdminSettings from "@/components/admin/AdminSettings";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const navItems = [
    { label: "Overview", icon: BarChart3, key: "overview" },
    { label: "Users", icon: Users, key: "users", badge: 3 },
    { label: "Sellers", icon: Store, key: "sellers" },
    { label: "Products", icon: Package, key: "products" },
    { label: "Orders", icon: ShoppingCart, key: "orders", badge: 12 },
    { label: "Promotions", icon: Tag, key: "promotions" },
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
          <div className="space-y-4">
            <h3 className="text-2xl font-semibold text-gray-900">Welcome</h3>
            <p className="text-gray-600">
              Select an option from the sidebar to get started.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-50 to-gray-100">
      <div className="flex">
        {/* Sticky Sidebar */}
        <div
          className={`${sidebarCollapsed ? "w-20" : "w-72"} transition-all duration-300 ease-in-out`}
        >
          <div
            className="fixed h-screen bg-white/80 backdrop-blur-xl shadow-2xl border-r border-gray-200/50 z-40"
            style={{ width: sidebarCollapsed ? "5rem" : "18rem" }}
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-200/50">
              <div className="flex items-center justify-between">
                {!sidebarCollapsed && (
                  <div>
                    <h2 className="text-2xl font-bold bg-green-900 bg-clip-text text-transparent">
                      Admin
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">Dashboard</p>
                  </div>
                )}
                <button
                  onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                  className="p-2 rounded-xl hover:bg-gray-100 transition-colors duration-200 group"
                >
                  {sidebarCollapsed ? (
                    <Menu className="w-5 h-5 text-gray-600 group-hover:text-gray-800" />
                  ) : (
                    <ChevronLeft className="w-5 h-5 text-gray-600 group-hover:text-gray-800" />
                  )}
                </button>
              </div>
            </div>

            {/* Navigation */}
            <nav className="mt-6 px-4 h-full overflow-y-auto pb-32">
              <div className="space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.key;

                  return (
                    <button
                      key={item.key}
                      onClick={() => setActiveTab(item.key)}
                      className={`w-full group relative overflow-hidden rounded-2xl transition-all duration-300 ${
                        isActive
                          ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      <div
                        className={`flex items-center p-4 ${sidebarCollapsed ? "justify-center" : ""}`}
                      >
                        <div className="relative">
                          <Icon
                            className={`w-6 h-6 transition-transform duration-200 ${isActive ? "scale-110" : "group-hover:scale-105"}`}
                          />
                          {item.badge && sidebarCollapsed && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-medium text-[10px]">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        {!sidebarCollapsed && (
                          <>
                            <span className="ml-4 font-medium text-sm leading-5">
                              {item.label}
                            </span>
                            {item.badge && (
                              <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      {/* Active indicator */}
                      {isActive && (
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 opacity-10 pointer-events-none" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Bottom section - Admin Profile */}
              {!sidebarCollapsed && (
                <div className="absolute bottom-6 left-4 right-4">
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-blue-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          A
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          Admin User
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          admin@company.com
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </nav>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-h-screen">
          <div className="p-8">{renderContent()}</div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
