import { useState, useEffect, useRef } from "react";
import {
  Search,
  MapPin,
  Camera,
  Globe,
  Users,
  Shield,
  Package,
  Clock,
  Star,
  Store,
  FileText,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { searchApi, ProductSearchResult, ShopSearchResult } from "@/lib/searchApi";
import { Requirement } from "@/lib/requirementApi";

const Hero = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("LK");
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<{
    products: ProductSearchResult[];
    shops: ShopSearchResult[];
    requirements: Requirement[];
  }>({
    products: [],
    shops: [],
    requirements: [],
  });
  
  const searchRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Perform live search with debouncing
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (searchQuery.trim().length >= 2) {
      debounceTimerRef.current = setTimeout(async () => {
        setIsSearching(true);
        try {
          const [productsRes, shopsRes, requirementsRes] = await Promise.all([
            searchApi.searchProducts(searchQuery, 5),
            searchApi.searchShops(searchQuery, 5),
            searchApi.searchRequirements(searchQuery, 5),
          ]);

          setSearchResults({
            products: productsRes.results || [],
            shops: shopsRes.results || [],
            requirements: requirementsRes.results || [],
          });
          setShowDropdown(true);
        } catch (error) {
          console.error("Live search failed:", error);
        } finally {
          setIsSearching(false);
        }
      }, 300); // 300ms debounce
    } else {
      setShowDropdown(false);
      setSearchResults({ products: [], shops: [], requirements: [] });
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchQuery]);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    if (searchQuery.trim()) {
      setShowDropdown(false);
      navigate(`/global-search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleResultClick = (type: 'product' | 'shop' | 'requirement', id: string, name: string) => {
    setShowDropdown(false);
    setSearchQuery("");
    if (type === 'product') {
      navigate(`/product/${id}`);
    } else if (type === 'shop') {
      // If there's no dedicated shop page yet, navigate to search results for this shop
      navigate(`/global-search?q=${encodeURIComponent(name)}`);
    } else if (type === 'requirement') {
      // Navigate to search results for this requirement
      navigate(`/global-search?q=${encodeURIComponent(name)}`);
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    setShowDropdown(false);
  };

  const totalResults = searchResults.products.length + searchResults.shops.length + searchResults.requirements.length;


  const frequentlySearched = [
    "organic groceries",
    "designer clothing",
    "luxury properties",
    "fine dining",
    "premium electronics",
  ];

  return (
    <section className="relative min-h-[600px] bg-gradient-to-br from-primary via-primary/90 to-primary overflow-hidden">
      {/* Background overlay with subtle pattern */}
      <div className="absolute inset-0 bg-black/20"></div>

      {/* Background image */}
      <div className="absolute inset-0 opacity-30">
        <img
          src="/Generated Image September 14, 2025 - 11_06AM.png?w=1920&h=1080&fit=crop"
          alt="Heritage marketplace"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="relative container mx-auto px-4 py-16 lg:py-24">
        <div className="max-w-4xl">
          {/* Learn about section */}
          <div className="flex items-center gap-2 mb-6">
            <div className="w-6 h-6 bg-card rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-category-promotion rounded-full"></div>
            </div>
            <span className="text-primary-foreground text-sm font-medium">
              Learn about Heritage.com
            </span>
          </div>

          {/* Main heading */}
          <div className="mb-12">
            <h1 className="text-4xl lg:text-6xl xl:text-7xl font-bold text-primary-foreground leading-tight mb-6">
              The leading premium marketplace for
              <br />
              <span className="bg-gradient-to-r from-category-promotion/80 to-category-promotion bg-clip-text text-transparent">
                global heritage
              </span>
            </h1>
          </div>

          {/* Search section */}
          <div className="relative" ref={searchRef}>
            <div className="bg-card rounded-2xl shadow-2xl p-4 mb-8 max-w-4xl">
              <form onSubmit={handleSearch}>
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1 flex items-center gap-3 px-4 py-2">
                    <Search className="w-5 h-5 text-muted-foreground" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search for products, shops, or requirements..."
                      className="flex-1 bg-transparent border-0 focus:outline-none text-foreground placeholder-muted-foreground text-lg"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={clearSearch}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 px-4 py-2 border-l border-border">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    🇱🇰 in LK
                  </div>

                  <div className="flex items-center gap-3">
                    <Button 
                      type="submit"
                      className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground px-8 py-3 rounded-xl text-lg font-semibold shadow-lg transition-all duration-200"
                    >
                      <Search className="w-5 h-5 mr-2" />
                      Search
                    </Button>
                  </div>
                </div>
              </form>
            </div>

            {/* Search Dropdown */}
            {showDropdown && searchQuery.trim().length >= 2 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-card rounded-2xl shadow-2xl border border-border max-h-[500px] overflow-y-auto z-50 max-w-4xl">
                {isSearching ? (
                  <div className="p-8 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    <p className="mt-2 text-muted-foreground">Searching...</p>
                  </div>
                ) : totalResults === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-muted-foreground">No results found for "{searchQuery}"</p>
                  </div>
                ) : (
                  <div className="p-4">
                    {/* Products Section */}
                    {searchResults.products.length > 0 && (
                      <div className="mb-4">
                        <div className="flex items-center gap-2 mb-3 px-2">
                          <Package className="w-4 h-4 text-primary" />
                          <h3 className="font-semibold text-sm text-foreground">Products ({searchResults.products.length})</h3>
                        </div>
                        <div className="space-y-1">
                          {searchResults.products.map((product) => (
                            <button
                              key={product.id}
                              onClick={() => handleResultClick('product', product.id, product.name)}
                              className="w-full text-left px-3 py-2 rounded-lg hover:bg-accent transition-colors flex items-center gap-3"
                            >
                              {product.image_url ? (
                                <img 
                                  src={product.image_url} 
                                  alt={product.name}
                                  className="w-12 h-12 object-cover rounded"
                                />
                              ) : (
                                <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                                  <Package className="w-6 h-6 text-muted-foreground" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{product.name}</p>
                                <p className="text-xs text-muted-foreground truncate">{product.description}</p>
                                <p className="text-sm font-semibold text-primary mt-1">${product.price.toFixed(2)}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Shops Section */}
                    {searchResults.shops.length > 0 && (
                      <div className="mb-4">
                        <div className="flex items-center gap-2 mb-3 px-2">
                          <Store className="w-4 h-4 text-primary" />
                          <h3 className="font-semibold text-sm text-foreground">Shops ({searchResults.shops.length})</h3>
                        </div>
                        <div className="space-y-1">
                          {searchResults.shops.map((shop) => (
                            <button
                              key={shop.id}
                              onClick={() => handleResultClick('shop', shop.id, shop.name)}
                              className="w-full text-left px-3 py-2 rounded-lg hover:bg-accent transition-colors flex items-center gap-3"
                            >
                              <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded flex items-center justify-center">
                                <Store className="w-6 h-6 text-primary" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{shop.name}</p>
                                <p className="text-xs text-muted-foreground truncate">{shop.description}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Requirements Section */}
                    {searchResults.requirements.length > 0 && (
                      <div className="mb-2">
                        <div className="flex items-center gap-2 mb-3 px-2">
                          <FileText className="w-4 h-4 text-primary" />
                          <h3 className="font-semibold text-sm text-foreground">Requirements ({searchResults.requirements.length})</h3>
                        </div>
                        <div className="space-y-1">
                          {searchResults.requirements.map((req) => (
                            <button
                              key={req.id}
                              onClick={() => handleResultClick('requirement', req.id, req.name)}
                              className="w-full text-left px-3 py-2 rounded-lg hover:bg-accent transition-colors flex items-center gap-3"
                            >
                              <div className="w-12 h-12 bg-gradient-to-br from-blue-500/20 to-blue-500/10 rounded flex items-center justify-center">
                                <FileText className="w-6 h-6 text-blue-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{req.name}</p>
                                <p className="text-xs text-muted-foreground truncate">{req.description}</p>
                                {req.quantity && (
                                  <p className="text-xs text-muted-foreground mt-1">Qty: {req.quantity}</p>
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* View All Results Link */}
                    <div className="mt-4 pt-3 border-t border-border">
                      <button
                        onClick={() => handleSearch()}
                        className="w-full text-center py-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                      >
                        View all {totalResults} results →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Frequently searched */}
          <div className="mb-12">
            <div className="flex items-center gap-4 mb-4">
              <span className="text-primary-foreground/80 font-medium">
                Frequently searched:
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {frequentlySearched.map((term, index) => (
                <button
                  key={index}
                  className="px-4 py-2 bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 rounded-full text-primary-foreground text-sm hover:bg-primary-foreground/20 transition-colors duration-200"
                  onClick={() => {
                    setSearchQuery(term);
                    navigate(`/global-search?q=${encodeURIComponent(term)}`);
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-16 max-w-4xl">
          <div className="bg-primary-foreground/10 backdrop-blur-sm rounded-xl p-6 border border-primary-foreground/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Globe className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-primary-foreground">200+</div>
                <div className="text-primary-foreground/70 text-sm">Countries & Regions</div>
              </div>
            </div>
          </div>

          <div className="bg-primary-foreground/10 backdrop-blur-sm rounded-xl p-6 border border-primary-foreground/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <Users className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-primary-foreground">40M+</div>
                <div className="text-primary-foreground/70 text-sm">Active Buyers</div>
              </div>
            </div>
          </div>

          <div className="bg-primary-foreground/10 backdrop-blur-sm rounded-xl p-6 border border-primary-foreground/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Package className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-primary-foreground">200K+</div>
                <div className="text-primary-foreground/70 text-sm">Premium Suppliers</div>
              </div>
            </div>
          </div>

          <div className="bg-primary-foreground/10 backdrop-blur-sm rounded-xl p-6 border border-primary-foreground/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <Shield className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-primary-foreground">99.9%</div>
                <div className="text-primary-foreground/70 text-sm">Order Protection</div>
              </div>
            </div>
          </div>
        </div>

        {/* Trust indicators - Additional section */}
        <div className="flex items-center justify-center gap-8 mt-12 pt-8 border-t border-primary-foreground/20">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-green-100/20 rounded-full">
              <Clock className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <span className="text-primary-foreground font-semibold">Fast Delivery</span>
              <p className="text-primary-foreground/70 text-sm">Same day delivery</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="p-2 bg-yellow-100/20 rounded-full">
              <Star className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <span className="text-primary-foreground font-semibold">4.8 Rating</span>
              <p className="text-primary-foreground/70 text-sm">Trusted by millions</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100/20 rounded-full">
              <Shield className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <span className="text-primary-foreground font-semibold">Secure Payment</span>
              <p className="text-primary-foreground/70 text-sm">100% protected</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
