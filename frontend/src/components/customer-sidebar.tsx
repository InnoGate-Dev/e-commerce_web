"use client";

import * as React from "react";
import {
  IconShoppingCart,
  IconPackage,
  IconStar,
  IconMapPin,
  IconCreditCard,
  IconTicket,
  IconReplace,
  IconUser,
  IconSettings,
  IconHelp,
  IconLogout,
  IconLayoutDashboard,
  IconInnerShadowTop,
  IconFolder,
  IconFileDescription,
  IconFileAi,
  IconReport,
} from "@tabler/icons-react";
import { Package, ShoppingBag, FolderTree } from "lucide-react";
import { useSellerMode } from "@/contexts/SellerModeContext";
import { useAuth } from "@/contexts/AuthContext";

import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const data = {
  navMain: [
    {
      title: "Overview",
      url: "/user/dashboard?section=overview",
      icon: IconLayoutDashboard,
    },
    {
      title: "Requested Quotations",
      url: "/user/dashboard?section=requested-quotations",
      icon: IconFileDescription,
    },

    {
      title: "My Orders",
      url: "/user/dashboard?section=orders",
      icon: IconPackage,
    },

    {
      title: "Shopping Cart",
      url: "/user/dashboard?section=cart",
      icon: IconShoppingCart,
    },
    // {
    //   title: "Cart & Wishlist",
    //   url: "/user/dashboard?section=wishlist",
    //   icon: IconHeart,
    // },
    {
      title: "My Reviews",
      url: "/user/dashboard?section=reviews",
      icon: IconStar,
    },
    {
      title: "Notifications",
      url: "/user/dashboard?section=notifications",
      icon: IconReport,
    },
    {
      title: "Address Book",
      url: "/user/dashboard?section=addresses",
      icon: IconMapPin,
    },
    {
      title: "Payment Methods",
      url: "/user/dashboard?section=payments",
      icon: IconCreditCard,
    },
    {
      title: "Returns & Refunds",
      url: "/user/dashboard?section=returns",
      icon: IconReplace,
    },
  ],
  navSeller: [
    {
      title: "Seller Overview",
      url: "/user/dashboard?section=seller-overview",
      icon: IconLayoutDashboard,
    },
    {
      title: "My Shops",
      url: "/user/dashboard?section=shops",
      icon: IconFolder,
    },
    {
      title: "Quotation Requests",
      url: "/user/dashboard?section=quotations",
      icon: IconFileDescription,
    },
    {
      title: "Product Requirements",
      url: "/user/dashboard?section=requirements",
      icon: IconFileAi,
    },
    {
      title: "Products",
      url: "/user/dashboard?section=seller-products",
      icon: Package,
    },
    {
      title: "Categories",
      url: "/user/dashboard?section=seller-categories",
      icon: FolderTree,
    },
    {
      title: "Shop Orders",
      url: "/user/dashboard?section=seller-orders",
      icon: ShoppingBag,
    },
    // {
    //   title: "Analytics",
    //   url: "/user/dashboard?section=seller-analytics",
    //   icon: BarChart3,
    // },
    // {
    //   title: "Inventory",
    //   url: "/user/dashboard?section=seller-inventory",
    //   icon: Archive,
    // },
  ],
  navSecondary: [
    {
      title: "My Profile",
      url: "/user/dashboard?section=profile",
      icon: IconUser,
    },
    {
      title: "Account Security",
      url: "/user/dashboard?section=security",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "/user/dashboard?section=help",
      icon: IconHelp,
    },
  ],
};

export function CustomerSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const { isSellerMode } = useSellerMode();
  const { user } = useAuth();

  // Create user object for NavUser component
  const userData = {
    name: user?.name || "Guest User",
    email: user?.email || "guest@example.com",
    avatar: user?.profile_image || "/avatars/customer.jpg",
  };

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarContent>
        <NavMain items={data.navMain} />
        {isSellerMode && (
          <>
            <div className="px-3 py-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Seller Tools
              </p>
            </div>
            <NavMain items={data.navSeller} />
          </>
        )}
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
        <div className="p-2">
          <button
            onClick={() => {
              localStorage.clear();
              window.location.href = "/login";
            }}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <IconLogout className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
