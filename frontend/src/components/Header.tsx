
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
  Package
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCart } from '@/contexts/CartContext';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const location = useLocation();
  const { getTotalItems } = useCart();

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Groceries', href: '/groceries' },
    { name: 'Fashion', href: '/fashion' },
    { name: 'Properties', href: '/properties' },
    { name: 'Restaurants', href: '/restaurants' },
    { name: 'About Us', href: '/about' },
    { name: 'Contact', href: '/contact' },
  ];

  const isCurrentPage = (href) => location.pathname === href;

  return (
    <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <div className="text-2xl font-bold luxury-heading text-old-money-primary">
              Heritage
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`body-text font-medium transition-colors ${
                  isCurrentPage(item.href)
                    ? 'text-old-money-primary border-b-2 border-old-money-primary pb-1'
                    : 'text-old-money-secondary hover:text-old-money-primary'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="text-old-money-secondary hover:text-old-money-primary">
              <Search className="h-5 w-5" />
            </Button>
            
            <Link to="/notifications">
              <Button variant="ghost" size="sm" className="text-old-money-secondary hover:text-old-money-primary relative">
                <Bell className="h-5 w-5" />
                <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs bg-red-500 hover:bg-red-500">
                  3
                </Badge>
              </Button>
            </Link>

            <Link to="/cart">
              <Button variant="ghost" size="sm" className="text-old-money-secondary hover:text-old-money-primary relative">
                <ShoppingBag className="h-5 w-5" />
                {getTotalItems() > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs bg-old-money-primary hover:bg-old-money-primary">
                    {getTotalItems()}
                  </Badge>
                )}
              </Button>
            </Link>

            <DropdownMenu open={isUserMenuOpen} onOpenChange={setIsUserMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-old-money-secondary hover:text-old-money-primary">
                  <User className="h-5 w-5 mr-1" />
                  Account
                  <ChevronDown className="h-4 w-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-white border border-gray-200 shadow-lg">
                <DropdownMenuItem asChild>
                  <Link to="/customer-dashboard" className="flex items-center cursor-pointer">
                    <User className="h-4 w-4 mr-2" />
                    My Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/seller-dashboard" className="flex items-center cursor-pointer">
                    <Package className="h-4 w-4 mr-2" />
                    Seller Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/admin-dashboard" className="flex items-center cursor-pointer">
                    <Settings className="h-4 w-4 mr-2" />
                    Admin Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link to="/login">
              <Button className="bg-old-money-primary hover:bg-old-money-charcoal text-white">
                Sign In
              </Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center space-x-2">
            <Link to="/cart">
              <Button variant="ghost" size="sm" className="text-old-money-secondary hover:text-old-money-primary relative">
                <ShoppingBag className="h-5 w-5" />
                {getTotalItems() > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs bg-old-money-primary hover:bg-old-money-primary">
                    {getTotalItems()}
                  </Badge>
                )}
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              className="text-old-money-secondary hover:text-old-money-primary"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t border-gray-100">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`block px-3 py-2 text-base font-medium body-text transition-colors ${
                    isCurrentPage(item.href)
                      ? 'text-old-money-primary bg-old-money-stone'
                      : 'text-old-money-secondary hover:text-old-money-primary hover:bg-old-money-stone'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              <div className="border-t border-gray-100 pt-4 mt-4">
                <Link
                  to="/login"
                  className="block px-3 py-2 text-base font-medium text-old-money-secondary hover:text-old-money-primary body-text"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  to="/customer-dashboard"
                  className="block px-3 py-2 text-base font-medium text-old-money-secondary hover:text-old-money-primary body-text"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Dashboard
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
