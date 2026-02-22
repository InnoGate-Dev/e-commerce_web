import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CustomerSidebar } from "@/components/customer-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

// Import customer dashboard sections
import OverviewSection from "@/pages/customerdash/OverviewSection";
import CustomerOrdersSection from "@/pages/customerdash/CustomerOrdersSection";
import CustomerReviewsSection from "@/pages/customerdash/CustomerReviewsSection";
import AddressBookSection from "@/pages/customerdash/AddressBookSection";
import PaymentMethodsSection from "@/pages/customerdash/PaymentMethodsSection";
import ReturnsSection from "@/pages/customerdash/ReturnsSection";
import CustomerProfileSection from "@/pages/customerdash/CustomerProfileSection";
import AccountSecuritySection from "@/pages/customerdash/AccountSecuritySection";
import CustomerHelpSection from "@/pages/customerdash/CustomerHelpSection";
import ShopList from "@/components/ShopList";
import { Wishlist1 } from "@/components/wishlist1";
import QuotationsSection from "@/pages/userdash/QuotationsSection";
import RequestedQuotationsSection from "@/pages/customerdash/RequestedQuotationsSection";
import RequirementsSection from "@/pages/userdash/RequirementsSection";
import NotificationsSection from "@/pages/userdash/NotificationsSection";
import SellerOverview from "@/pages/userdash/Seller-overview";
import ProductsManagement from "@/pages/userdash/seller/ProductsManagement";
import CategoryManagement from "@/pages/userdash/CategoryManage";
import ShopOrdersSection from "@/pages/userdash/seller/ShopOrdersSection";
import AnalyticsSection from "@/pages/userdash/seller/AnalyticsSection";
import InventorySection from "@/pages/userdash/seller/InventorySection";

import Header from "@/components/Header";
import { useAuth } from "@/contexts/AuthContext";
import { useSellerMode } from "@/contexts/SellerModeContext";
import { profileApi } from "@/lib/profileApi";

export default function CustomerDashboard() {
  const [searchParams] = useSearchParams();
  const [activeSection, setActiveSection] = useState("overview");
  const { getUserId } = useAuth();
  const { setSellerMode } = useSellerMode();

  useEffect(() => {
    const section = searchParams.get("section");
    if (section) {
      setActiveSection(section);
    }
  }, [searchParams]);

  // Sync seller mode from backend on mount
  useEffect(() => {
    const syncSellerMode = async () => {
      const userId = getUserId();
      if (!userId) return;

      try {
        const profile = await profileApi.getUserProfile(userId);
        // Sync seller mode from backend if available
        if (profile.is_seller !== undefined) {
          setSellerMode(profile.is_seller);
        }
      } catch (error) {
        console.error("Failed to sync seller mode:", error);
        // Don't show error to user, just log it
      }
    };

    syncSellerMode();
  }, [getUserId, setSellerMode]);

  const getSectionTitle = () => {
    switch (activeSection) {
      case "overview":
        return "Dashboard Overview";
      case "shops":
        return "My Shops";
      case "requested-quotations":
        return "Requested Quotations";
      case "quotations":
        return "Quotation Requests";
      case "orders":
        return "My Orders";
      case "requirements":
        return "Requirements";
      case "cart":
        return "Shopping Cart";
      case "wishlist":
        return "Cart & Wishlist";
      case "reviews":
        return "My Reviews";
      case "addresses":
        return "Address Book";
      case "payments":
        return "Payment Methods";
      case "returns":
        return "Returns & Refunds";
      case "notifications":
        return "Notifications";
      case "profile":
        return "My Profile";
      case "security":
        return "Account Security";
      case "help":
        return "Help & Support";
      case "seller-overview":
        return "Seller Overview";
      case "seller-products":
        return "Products Management";
      case "seller-categories":
        return "Category Management";
      case "seller-orders":
        return "Shop Orders";
      case "seller-analytics":
        return "Analytics";
      // case "seller-inventory":
      //   return "Inventory Management";
      default:
        return "Customer Dashboard";
    }
  };

  const renderSection = () => {
    switch (activeSection) {
      case "overview":
        return <OverviewSection />;
      case "shops":
        return <ShopList />;
      case "requested-quotations":
        return <RequestedQuotationsSection />;
      case "quotations":
        return <QuotationsSection />;
      case "orders":
        return <CustomerOrdersSection />;
      case "requirements":
        return <RequirementsSection />;
      case "cart":
        return <Wishlist1/>;
      case "wishlist":
        return <Wishlist1 />;
      case "reviews":
        return <CustomerReviewsSection />;
      case "addresses":
        return <AddressBookSection />;
      case "payments":
        return <PaymentMethodsSection />;
      case "returns":
        return <ReturnsSection />;
      case "notifications":
        return <NotificationsSection />;
      case "profile":
        return <CustomerProfileSection />;
      case "security":
        return <AccountSecuritySection />;
      case "help":
        return <CustomerHelpSection />;
      case "seller-overview":
        return <SellerOverview />;
      case "seller-products":
        return <ProductsManagement onNavigate={setActiveSection} />;
      case "seller-categories":
        return <CategoryManagement />;
      case "seller-orders":
        return <ShopOrdersSection />;
      case "seller-analytics":
        return <AnalyticsSection />;
      // case "seller-inventory":
      //   return <InventorySection />;
      default:
        return <OverviewSection />;
    }
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Fixed Header at Top */}
      <div className="flex-shrink-0 w-full sticky top-0 z-50">
        <Header />
      </div>

      {/* Sidebar and Main Content Below Header */}
      <SidebarProvider
        style={
          {
            "--sidebar-width": "18rem",
          } as React.CSSProperties
        }
        className="flex-1 flex overflow-hidden [--header-height:5rem] lg:[--header-height:7.5rem]"
      >
        <CustomerSidebar className="!top-[var(--header-height)] !h-[calc(100svh-var(--header-height))]" />
        <SidebarInset className="flex-1 flex flex-col overflow-hidden">
          <SiteHeader title={getSectionTitle()} />
          <div className="flex-1 bg-background overflow-auto">
            <div className="@container/main p-4 md:p-6">{renderSection()}</div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
