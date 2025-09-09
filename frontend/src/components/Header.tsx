import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Menu,
  X,
  User,
  Search,
  ShoppingBag,
  Bell,
  ChevronDown,
  LogOut,
  Settings,
  Package,
  Globe,
  HelpCircle,
  Smartphone,
} from "lucide-react";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState("/");
  const [cartItems, setCartItems] = useState(2); // Mock cart items

  const navigation = [
    { name: "All categories", href: "/categories", hasDropdown: true },
    { name: "Featured selections", href: "/featured" },
    { name: "Order protections", href: "/protections" },
  ];

  const mainNavigation = [
    { name: "Home", href: "/" },
    { name: "Groceries", href: "/groceries" },
    { name: "Fashion", href: "/fashion" },
    { name: "Properties", href: "/properties" },
    { name: "Restaurants", href: "/restaurants" },
  ];

  const utilityLinks = [
    { name: "AI sourcing agent", href: "/ai-sourcing" },
    { name: "Buyer Central", href: "/buyer-central" },
    { name: "Help Center", href: "/help" },
    { name: "App & extension", href: "/app" },
    { name: "Become a supplier", href: "/become-supplier" },
  ];

  const isCurrentPage = (href) => currentPage === href;

  const handleNavClick = (href) => {
    setCurrentPage(href);
    setIsMenuOpen(false);
  };

  return (
    <>
      {/* Top utility bar - Alibaba style */}
      <div className="bg-gray-100 border-b border-gray-200 py-2 hidden lg:block">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <span className="text-gray-600">Deliver to:</span>
              <div className="flex items-center gap-1 text-slate-700 font-medium">
                <span className="text-lg">🇱🇰</span>
                <span>LK</span>
              </div>
            </div>

            <div className="flex items-center gap-6 text-gray-600">
              <div className="flex items-center gap-1">
                <Globe className="w-4 h-4" />
                <span>English</span>
                <span>-</span>
                <span>LKR</span>
              </div>

              <div className="flex items-center gap-6">
                {utilityLinks.map((link) => (
                  <button
                    key={link.name}
                    onClick={() => handleNavClick(link.href)}
                    className="hover:text-slate-700 transition-colors"
                  >
                    {link.name}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleNavClick("/login")}
                  className="hover:text-slate-700 transition-colors"
                >
                  Sign in
                </button>
                <Button
                  size="sm"
                  className="bg-slate-800 hover:bg-slate-900 text-white"
                  onClick={() => handleNavClick("/register")}
                >
                  Create account
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              onClick={() => handleNavClick("/")}
              className="flex items-center"
            >
              <div className="text-2xl font-bold text-slate-800">Heritage</div>
            </button>

            {/* Main Navigation - Alibaba style */}
            <nav className="hidden lg:flex items-center space-x-8">
              {navigation.map((item) => (
                <div key={item.name} className="relative">
                  <button
                    onClick={() => handleNavClick(item.href)}
                    className={`flex items-center gap-1 font-medium transition-colors ${
                      isCurrentPage(item.href)
                        ? "text-slate-800"
                        : "text-slate-600 hover:text-slate-800"
                    }`}
                  >
                    {item.hasDropdown && <Menu className="w-4 h-4 mr-1" />}
                    {item.name}
                  </button>
                </div>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                className="text-slate-600 hover:text-slate-800"
              >
                <Search className="h-5 w-5" />
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="text-slate-600 hover:text-slate-800 relative"
              >
                <Bell className="h-5 w-5" />
                <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs bg-red-500 hover:bg-red-500">
                  3
                </Badge>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="text-slate-600 hover:text-slate-800 relative"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartItems > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs bg-slate-800 hover:bg-slate-800">
                    {cartItems}
                  </Badge>
                )}
              </Button>

              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-slate-600 hover:text-slate-800"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                >
                  <User className="h-5 w-5 mr-1" />
                  Account
                  <ChevronDown className="h-4 w-4 ml-1" />
                </Button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 shadow-lg rounded-md py-2 z-50">
                    <button className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <User className="h-4 w-4 mr-2" />
                      My Profile
                    </button>
                    <button className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <Package className="h-4 w-4 mr-2" />
                      Seller Dashboard
                    </button>
                    <hr className="my-1 border-gray-200" />
                    <button className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <Settings className="h-4 w-4 mr-2" />
                      Admin Dashboard
                    </button>
                    <button className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="lg:hidden flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                className="text-slate-600 hover:text-slate-800 relative"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartItems > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs bg-slate-800 hover:bg-slate-800">
                    {cartItems}
                  </Badge>
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-slate-600 hover:text-slate-800"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </Button>
            </div>
          </div>

          {/* Secondary navigation - Your main categories */}
          <div className="hidden lg:flex items-center justify-center py-3 border-t border-gray-100">
            <nav className="flex items-center space-x-8">
              {mainNavigation.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleNavClick(item.href)}
                  className={`text-sm font-medium transition-colors ${
                    isCurrentPage(item.href)
                      ? "text-slate-800 border-b-2 border-slate-800 pb-1"
                      : "text-slate-600 hover:text-slate-800"
                  }`}
                >
                  {item.name}
                </button>
              ))}
              <button
                onClick={() => handleNavClick("/about")}
                className={`text-sm font-medium transition-colors ${
                  isCurrentPage("/about")
                    ? "text-slate-800 border-b-2 border-slate-800 pb-1"
                    : "text-slate-600 hover:text-slate-800"
                }`}
              >
                About Us
              </button>
              <button
                onClick={() => handleNavClick("/contact")}
                className={`text-sm font-medium transition-colors ${
                  isCurrentPage("/contact")
                    ? "text-slate-800 border-b-2 border-slate-800 pb-1"
                    : "text-slate-600 hover:text-slate-800"
                }`}
              >
                Contact
              </button>
            </nav>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t border-gray-100">
              {[...navigation, ...mainNavigation].map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleNavClick(item.href)}
                  className={`block w-full text-left px-3 py-2 text-base font-medium transition-colors ${
                    isCurrentPage(item.href)
                      ? "text-slate-800 bg-slate-100"
                      : "text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {item.name}
                </button>
              ))}
              <div className="border-t border-gray-100 pt-4 mt-4">
                <button
                  onClick={() => handleNavClick("/login")}
                  className="block w-full text-left px-3 py-2 text-base font-medium text-slate-600 hover:text-slate-800"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleNavClick("/customer-dashboard")}
                  className="block w-full text-left px-3 py-2 text-base font-medium text-slate-600 hover:text-slate-800"
                >
                  Dashboard
                </button>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export default Header;
