import React, { useState } from "react";
import {
  BarChart3,
  ShoppingBag,
  Package,
  Tag,
  TrendingUp,
  Settings,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import SellerOverview from "@/components/seller/SellerOverview";
import SellerOrders from "@/components/seller/SellerOrders";
import SellerProducts from "@/components/seller/SellerProducts";
import SellerPromotions from "@/components/seller/SellerPromotions";
import SellerAnalytics from "@/components/seller/SellerAnalytics";
import SellerSettings from "@/components/seller/SellerSettings";

const SellerDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Mock data
  const dashboardStats = {
    totalProducts: 45,
    totalOrders: 128,
    revenue: 12450,
    growth: 15.3,
  };

  const orders = [
    {
      id: "ORD-001",
      customer: {
        name: "John Doe",
        email: "john@example.com",
        phone: "+1 234 567 8900",
        address: "123 Main St, City, State 12345",
      },
      items: [
        { name: "Organic Apples", quantity: 2, price: 5.99 },
        { name: "Fresh Bread", quantity: 1, price: 3.5 },
      ],
      total: 15.48,
      status: "pending",
      date: "2024-01-15",
      notes: "Please deliver after 3 PM",
    },
    {
      id: "ORD-002",
      customer: {
        name: "Jane Smith",
        email: "jane@example.com",
        phone: "+1 234 567 8901",
        address: "456 Oak Ave, City, State 12345",
      },
      items: [{ name: "Diamond Ring", quantity: 1, price: 2499.99 }],
      total: 2499.99,
      status: "processing",
      date: "2024-01-14",
      notes: "Gift wrapping requested",
    },
  ];

  const products = [
    {
      id: "PROD-001",
      title: "Organic Apples",
      description: "Fresh organic apples from local farms",
      status: "active" as const,
      type: "product" as const,
      createdAt: "2024-01-10",
    },
    {
      id: "PROD-002",
      title: "Diamond Ring",
      description: "Luxury diamond engagement ring",
      status: "active" as const,
      type: "product" as const,
      createdAt: "2024-01-08",
    },
  ];

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case "processing":
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case "shipped":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "delivered":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "cancelled":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "processing":
        return "bg-blue-100 text-blue-800";
      case "shipped":
        return "bg-green-100 text-green-800";
      case "delivered":
        return "bg-green-200 text-green-900";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleStatusUpdate = (orderId, newStatus) => {
    console.log(`Updating order ${orderId} to status: ${newStatus}`);
    // Here you would update the order status
  };

  const handleViewOrder = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    setSelectedOrder(order);
  };

  const handleProductView = (id) => {
    console.log("Viewing product:", id);
  };

  const handleProductEdit = (id) => {
    console.log("Editing product:", id);
  };

  const handleProductDelete = (id) => {
    console.log("Deleting product:", id);
  };

  const handleAddProduct = () => {
    console.log("Adding new product");
  };

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <SellerOverview
            dashboardStats={dashboardStats}
            orders={orders}
            getStatusIcon={getStatusIcon}
            getStatusColor={getStatusColor}
          />
        );
      case "orders":
        return (
          <SellerOrders
            orders={orders}
            selectedOrder={selectedOrder}
            getStatusIcon={getStatusIcon}
            getStatusColor={getStatusColor}
            handleViewOrder={handleViewOrder}
            handleStatusUpdate={handleStatusUpdate}
            setSelectedOrder={setSelectedOrder}
          />
        );
      case "products":
        return (
          <SellerProducts
            products={products}
            handleProductView={handleProductView}
            handleProductEdit={handleProductEdit}
            handleProductDelete={handleProductDelete}
            handleAddProduct={handleAddProduct}
          />
        );
      case "promotions":
        return <SellerPromotions />;
      case "analytics":
        return <SellerAnalytics />;
      case "settings":
        return <SellerSettings />;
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
              Seller Dashboard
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
                onClick={() => setActiveTab("orders")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "orders"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <ShoppingBag className="inline w-5 h-5 mr-3" />
                Orders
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
                onClick={() => setActiveTab("promotions")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "promotions"
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Tag className="inline w-5 h-5 mr-3" />
                Promotions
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

export default SellerDashboard;
