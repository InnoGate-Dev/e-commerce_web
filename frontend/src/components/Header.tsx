import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, User, Search, ChevronDown, Globe, LogOut, LayoutDashboard, ShoppingCart } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cartApi } from "@/lib/cartApi";
import { CART_UPDATED_EVENT } from "@/lib/cartEvents";

const Header = ({ fullWidth = false }: { fullWidth?: boolean }) => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [cartItemCount, setCartItemCount] = React.useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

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

  // Fetch cart item count on mount and when auth changes
  React.useEffect(() => {
    const fetchCartCount = async () => {
      if (isAuthenticated) {
        try {
          const data = await cartApi.getCart();
          setCartItemCount(data.total_items || 0);
        } catch (error) {
          console.error("Failed to fetch cart count:", error);
        }
      } else {
        setCartItemCount(0);
      }
    };

    fetchCartCount();

    window.addEventListener(CART_UPDATED_EVENT, fetchCartCount);

    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, fetchCartCount);
    };
  }, [isAuthenticated]);

  const mainNavigation = [
    { name: "Home", href: "/" },
    { name: "Explore Products", href: "/productshowcase" },
    { name: "Product Requirements", href: "/requirements" },
    { name: "Business", href: "/business" },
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

  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    await logout();
    navigate('/'); // Navigate to home after logout
  };

  const handleCartClick = () => {
    if (isAuthenticated) {
      navigate("/cart");
    } else {
      navigate("/login", { state: { from: location.pathname } });
    }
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
      <div className="bg-primary text-primary-foreground py-2 hidden lg:block">
        <div className={fullWidth ? "w-full px-4" : "container mx-auto px-4"}>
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
        className={`bg-card ${isScrolled ? "shadow-md" : "shadow-sm"} relative z-50 transition-all duration-300`}
      >
        <div className={fullWidth ? "w-full px-4" : "container mx-auto px-4"}>
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <button
              onClick={() => handleNavClick("/")}
              className="flex items-center"
            >
              <div className="text-2xl font-bold text-foreground hover:text-foreground/80 transition-colors">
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
                      className={`text-sm font-medium transition-colors hover:text-foreground ${
                        isCurrentPage(item.href)
                          ? "text-foreground border-b-2 border-foreground pb-1"
                          : "text-muted-foreground"
                      }`}
                    >
                      {item.name}
                    </button>
                  ))}
                  <button
                    onClick={() => handleNavClick("/about")}
                    className={`text-sm font-medium transition-colors hover:text-foreground ${
                      isCurrentPage("/about")
                        ? "text-foreground border-b-2 border-foreground pb-1"
                        : "text-muted-foreground"
                    }`}
                  >
                    About Us
                  </button>
                  <button
                    onClick={() => handleNavClick("/contact")}
                    className={`text-sm font-medium transition-colors hover:text-foreground ${
                      isCurrentPage("/contact")
                        ? "text-foreground border-b-2 border-foreground pb-1"
                        : "text-muted-foreground"
                    }`}
                  >
                    Contact
                  </button>
                </div>
              </nav>
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center space-x-6">

              {/* Cart Icon - Always visible, handles auth redirect */}
              <button
                onClick={handleCartClick}
                className="text-muted-foreground hover:text-foreground transition-colors relative"
                title="Cart & Wishlist"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {cartItemCount > 9 ? '9+' : cartItemCount}
                  </span>
                )}
              </button>

          

              <div className="relative user-menu-container">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleUserMenu}
                  className="text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  <User className="h-5 w-5" />
                  <ChevronDown className="h-4 w-4" />
                </Button>

                {/* User dropdown menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-popover rounded-md shadow-lg border border-border z-50">
                    <div className="py-1">
                      {isAuthenticated && user ? (
                        <>
                          <div className="px-4 py-2 text-sm border-b border-border">
                            <p className="font-medium text-popover-foreground">{user.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                          </div>
                          <button
                            onClick={() => {
                              handleNavClick("/user/dashboard");
                              setIsUserMenuOpen(false);
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-popover-foreground hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                          >
                            <LayoutDashboard className="h-4 w-4" />
                            Dashboard
                          </button>
                          <div className="border-t border-border my-1"></div>
                          <button
                            onClick={handleLogout}
                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 flex items-center gap-2"
                          >
                            <LogOut className="h-4 w-4" />
                            Sign Out
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              navigate("/login", { state: { from: location.pathname } });
                              setIsUserMenuOpen(false);
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-popover-foreground hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                          >
                            <User className="h-4 w-4" />
                            Sign In
                          </button>
                          <button
                            onClick={() => {
                              handleNavClick("/register");
                              setIsUserMenuOpen(false);
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-popover-foreground hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                          >
                            <User className="h-4 w-4" />
                            Create Account
                          </button>
                        </>
                      )}
                      <div className="border-t border-border my-1"></div>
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
                className="text-muted-foreground hover:text-foreground"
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
            <div className="p-4 border-t border-border">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full bg-muted border-0 pl-10 pr-3 py-2 rounded-md focus:ring-2 focus:ring-ring focus:bg-card transition-all"
                  placeholder="Search..."
                />
              </div>
            </div>

            <div className="px-2 pt-2 pb-3 space-y-1 bg-card border-t border-border">
              {mainNavigation.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleNavClick(item.href)}
                  className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    isCurrentPage(item.href)
                      ? "text-foreground bg-accent"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  }`}
                >
                  {item.name}
                </button>
              ))}

              <div className="border-t border-border my-2"></div>

              <button
                onClick={() => {
                   handleCartClick();
                   setIsMenuOpen(false);
                }}
                className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-muted-foreground hover:text-foreground hover:bg-accent"
              >
                <ShoppingCart className="h-5 w-5 mr-2 inline" />
                Cart
              </button>

              <div className="border-t border-border pt-4 mt-4">
                {isAuthenticated && user ? (
                  <>
                    <div className="px-3 py-2 mb-2">
                      <p className="text-sm font-medium text-foreground">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <button
                      onClick={() => handleNavClick("/user/dashboard")}
                      className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-muted-foreground hover:text-foreground hover:bg-accent"
                    >
                      <LayoutDashboard className="h-5 w-5 mr-2 inline" />
                      Dashboard
                    </button>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="h-5 w-5 mr-2 inline" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        navigate("/login", { state: { from: location.pathname } });
                        setIsMenuOpen(false);
                      }}
                      className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-muted-foreground hover:text-foreground hover:bg-accent"
                    >
                      <User className="h-5 w-5 mr-2 inline" />
                      Sign In
                    </button>
                    <button
                      onClick={() => handleNavClick("/register")}
                      className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-muted-foreground hover:text-foreground hover:bg-accent"
                    >
                      <User className="h-5 w-5 mr-2 inline" />
                      Create Account
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export default Header;
