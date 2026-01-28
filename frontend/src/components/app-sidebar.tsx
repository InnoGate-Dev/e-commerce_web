"use client"

import * as React from "react"
import {
  IconCamera,
  IconChartBar,
  IconDashboard,
  IconDatabase,
  IconFileAi,
  IconFileDescription,
  IconFileWord,
  IconFolder,
  IconHelp,
  IconInnerShadowTop,
  IconListDetails,
  IconLogout,
  IconReport,
  IconSearch,
  IconSettings,
  IconUsers,
} from "@tabler/icons-react"
import { Package, BarChart3, Archive, ShoppingBag } from "lucide-react"
import { useSellerMode } from "@/contexts/SellerModeContext"

import { NavMain } from '@/components/nav-main'
import { NavSecondary } from '@/components/nav-secondary'
import { NavUser } from '@/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Overview",
      url: "/dashboard?section=overview",
      icon: IconDashboard,
    },
    {
      title: "My Shops",
      url: "/dashboard?section=shops",
      icon: IconFolder,
    },
    {
      title: "Quotation Requests",
      url: "/dashboard?section=quotations",
      icon: IconFileDescription,
    },
    {
      title: "Orders",
      url: "/dashboard?section=orders",
      icon: IconListDetails,
    },
    {
      title: "Requirements",
      url: "/dashboard?section=requirements",
      icon: IconFileAi,
    },
    {
      title: "Reviews",
      url: "/dashboard?section=reviews",
      icon: IconReport,
    },
    {
      title: "Notifications",
      url: "/dashboard?section=notifications",
      icon: IconReport,
    },
  ],
  navSeller: [
    {
      title: "Products",
      url: "/dashboard?section=seller-products",
      icon: Package,
    },
    {
      title: "Shop Orders",
      url: "/dashboard?section=seller-orders",
      icon: ShoppingBag,
    },
    {
      title: "Analytics",
      url: "/dashboard?section=seller-analytics",
      icon: BarChart3,
    },
    // {
    //   title: "Inventory",
    //   url: "/dashboard?section=seller-inventory",
    //   icon: Archive,
    // },
  ],
  navSecondary: [
    {
      title: "Profile",
      url: "/dashboard?section=profile",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "/dashboard?section=help",
      icon: IconHelp,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { isSellerMode } = useSellerMode();

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="#">
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">E-Commerce</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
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
        <NavUser user={data.user} />
        <div className="p-2">
          <button
            onClick={() => {
              localStorage.clear();
              window.location.href = '/login';
            }}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <IconLogout className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
