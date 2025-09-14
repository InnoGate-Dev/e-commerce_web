import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, User, Search, ChevronDown, Globe } from "lucide-react";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);

  // Use React hooks directly at the top level
  const navigate = useNavigate();
  const location = useLocation();

  // Handle scroll effect for navbar
  React.useEffect(() => {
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

  const mainNavigation = [
    { name: "Home", href: "/" },
    { name: "Groceries", href: "/groceries" },
    { name: "Fashion", href: "/fashion" },
    { name: "Properties", href: "/properties" },
    { name: "Restaurants", href: "/restaurants" },
  ];

  const isCurrentPage = (href: string) => {
    return location.pathname === href;
  };

  const handleNavClick = (href: string) => {
    navigate(href);
    setIsMenuOpen(false);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  // Close user menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isUserMenuOpen &&
        !(event.target as Element).closest(".user-menu-container")
      ) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isUserMenuOpen]);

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
              <div className="relative user-menu-container">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleUserMenu}
                  className="text-slate-600 hover:text-slate-800 flex items-center gap-1"
                >
                  <User className="h-5 w-5" />
                  <ChevronDown className="h-4 w-4" />
                </Button>

                {/* User dropdown menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                    <div className="py-1">
                      <button
                        onClick={() => {
                          handleNavClick("/login");
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-800 flex items-center gap-2"
                      >
                        <User className="h-4 w-4" />
                        Sign In
                      </button>
                      <button
                        onClick={() => {
                          handleNavClick("/register");
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-800 flex items-center gap-2"
                      >
                        <User className="h-4 w-4" />
                        Create Account
                      </button>
                      <div className="border-t border-gray-100 my-1"></div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="lg:hidden flex items-center space-x-2">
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
                  <User className="h-5 w-5 mr-2 inline" />
                  Create Account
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
