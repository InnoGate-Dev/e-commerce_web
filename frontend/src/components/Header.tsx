import React, { useState, useEffect } from "react";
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
  const [isScrolled, setIsScrolled] = useState(false);

  // Handle scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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

  const isCurrentPage = (href: string) => currentPage === href;

  const handleNavClick = (href: string) => {
    setCurrentPage(href);
    setIsMenuOpen(false);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  return (
    <>
      {/* Top utility bar */}
      <div className="bg-slate-800 text-white py-2 hidden lg:block">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 font-medium">
                <span className="text-lg">🇱🇰</span>
                <span>LK</span>
              </div>
              <div className="flex items-center gap-1">
                <Globe className="w-4 h-4" />
                <span>English | LKR</span>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <a
                href="/help"
                className="flex items-center gap-1 hover:text-slate-300 transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Help</span>
              </a>
              <a
                href="/track"
                className="flex items-center gap-1 hover:text-slate-300 transition-colors"
              >
                <Package className="w-4 h-4" />
                <span>Track Order</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header
        className={`bg-white ${isScrolled ? "shadow-md" : "shadow-sm"} sticky top-0 z-50 transition-all duration-300`}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <button
              onClick={() => handleNavClick("/")}
              className="flex items-center"
            >
              <div className="text-2xl font-bold text-slate-800 hover:text-slate-600 transition-colors">
                Heritage
              </div>
            </button>

            <div className="hidden lg:block border-t border-gray-100">
              <nav className="flex items-center justify-center py-3">
                <div className="flex items-center space-x-8">
                  {mainNavigation.map((item) => (
                    <button
                      key={item.name}
                      onClick={() => handleNavClick(item.href)}
                      className={`text-sm font-medium transition-colors hover:text-slate-800 ${
                        isCurrentPage(item.href)
                          ? "text-slate-800 border-b-2 border-slate-800 pb-1"
                          : "text-slate-600"
                      }`}
                    >
                      {item.name}
                    </button>
                  ))}
                  <button
                    onClick={() => handleNavClick("/about")}
                    className={`text-sm font-medium transition-colors hover:text-slate-800 ${
                      isCurrentPage("/about")
                        ? "text-slate-800 border-b-2 border-slate-800 pb-1"
                        : "text-slate-600"
                    }`}
                  >
                    About Us
                  </button>
                  <button
                    onClick={() => handleNavClick("/contact")}
                    className={`text-sm font-medium transition-colors hover:text-slate-800 ${
                      isCurrentPage("/contact")
                        ? "text-slate-800 border-b-2 border-slate-800 pb-1"
                        : "text-slate-600"
                    }`}
                  >
                    Contact
                  </button>
                </div>
              </nav>
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center space-x-6">
              <Button
                variant="default"
                className="bg-slate-800 hover:bg-slate-700 text-white"
              >
                Sign Up
              </Button>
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

          {/* Secondary navigation - Categories */}
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden">
            {/* Mobile search */}
            <div className="p-4 border-t border-gray-100">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full bg-gray-100 border-0 pl-10 pr-3 py-2 rounded-md focus:ring-2 focus:ring-slate-700 focus:bg-white transition-all"
                  placeholder="Search..."
                />
              </div>
            </div>

            <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t border-gray-100">
              {mainNavigation.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleNavClick(item.href)}
                  className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    isCurrentPage(item.href)
                      ? "text-slate-800 bg-slate-100"
                      : "text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {item.name}
                </button>
              ))}

              <div className="border-t border-gray-100 my-2"></div>

              {navigation.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleNavClick(item.href)}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                >
                  {item.name}
                  {item.hasDropdown && (
                    <ChevronDown className="h-4 w-4 ml-1 inline" />
                  )}
                </button>
              ))}

              <div className="border-t border-gray-100 pt-4 mt-4">
                <button
                  onClick={() => handleNavClick("/login")}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                >
                  <User className="h-5 w-5 mr-2 inline" />
                  Sign In
                </button>
                <button
                  onClick={() => handleNavClick("/register")}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                >
                  Create Account
                </button>
                <button
                  onClick={() => handleNavClick("/help")}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                >
                  <HelpCircle className="h-5 w-5 mr-2 inline" />
                  Help & Support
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
