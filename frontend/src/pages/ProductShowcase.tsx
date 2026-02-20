import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Star, Heart, Search, ShoppingCart
} from 'lucide-react';

import { searchApi, ProductSearchResult } from '@/lib/searchApi';
import { productApi } from '@/lib/productApi';
import { toast } from "sonner"
import { useNavigate } from 'react-router-dom';
import LazyImage from '@/components/ui/LazyImage';
import { cartApi } from '@/lib/cartApi';
import { triggerCartUpdate } from '@/lib/cartEvents';
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from 'react-router-dom';

// Simple debounce function
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const ProductShowcase = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  
  // Search state
  const [isSearching, setIsSearching] = useState(false);

  const [hasSearched, setHasSearched] = useState(false);
  
  // Suggestion state
  const [suggestions, setSuggestions] = useState<ProductSearchResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Fetch products on mount
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
      setLoading(true);
      try {
           console.log("Calling productApi.getProducts");
           const response = await productApi.getProducts({
               limit: 20, // Reduced from 50 for faster initial load
           });
           console.log("productApi response:", response);
           console.log("Setting products to:", response.products);
           setProducts(response.products);
      } catch (err) {
          console.error("Error loading products", err);
      } finally {
          setLoading(false);
      }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  // Fetch suggestions when query changes
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (debouncedSearchQuery.trim().length > 1 && !hasSearched) {
          try {
            const finalQuery = debouncedSearchQuery;
            const response = await searchApi.searchProducts(finalQuery, 5); // Limit to 5 suggestions
            setSuggestions(response.results);
            setShowSuggestions(true);
          } catch (error) {
            console.error("Failed to fetch suggestions:", error);
          }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };

    fetchSuggestions();
  }, [debouncedSearchQuery, hasSearched]);

  // Handle search
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
       setHasSearched(false);
       fetchProducts();
       return;
    }

    setShowSuggestions(false); // Hide suggestions when searching
    setIsSearching(true);
    setHasSearched(true);
    
    try {
      const finalQuery = searchQuery;
      const response = await searchApi.searchProducts(finalQuery);
      // Map search results to product structure
      const mappedResults = response.results.map(r => ({
          ...r,
          // Map properties if needed
          id: r.id,
          name: r.name,
          retail_price: r.price,
          images: r.image_url ? [r.image_url] : [],
          section: 'Search Result'
      }));
      setProducts(mappedResults);
      
      if (mappedResults.length === 0) {
        toast("No results found", {
          description: "Try adjusting your search terms.",
        })
      }
    } catch (error) {
      console.error("Search failed:", error);
      toast("Search failed", {
        description: "Please try again later.",
      })
      setProducts([]);
    } finally {
      setIsSearching(false);
    }
  };
  
  // Handle suggestion click
  const handleSuggestionClick = (productId: string) => {
    navigate(`/product/${productId}`);
    setShowSuggestions(false);
  };

  // Handle key press for search
  const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
          handleSearch();
      }
  }

  // Clear search
  const handleClearSearch = () => {
      setSearchQuery('');
      setHasSearched(false);
      setShowSuggestions(false);
      fetchProducts();
  };


  // Render unified card
  const renderProductCard = (product: any) => {
    // Common props
    const imageUrl = (product.images && product.images.length > 0) ? product.images[0] : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop';
    const price = product.retail_price || product.price || 0;
    const originalPrice = product.original_price || product.wholesale_price;
    const categoryName = product.category_name || product.section || 'General';
    
    const handleCardClick = () => {
        navigate(`/product/${product.id}`, { state: { product } });
    };

    const handleAddToCart = async (e: React.MouseEvent) => {
        e.stopPropagation();

        if (!isAuthenticated) {
            navigate("/login", { state: { from: location.pathname } });
            return;
        }

        try {
            await cartApi.addToCart(product.id.toString(), 1);
            triggerCartUpdate();
            toast.success(`${product.name} added to cart`);
        } catch (error) {
            console.error("Failed to add to cart:", error);
            toast.error("Failed to add to cart");
        }
    };

    return (
        <div
            key={product.id}
            onClick={handleCardClick}
            className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 cursor-pointer border border-gray-100 hover:border-blue-200 flex flex-col"
        >
          {/* Image Section */}
          <div className="relative overflow-hidden bg-gray-50 aspect-square">
            <LazyImage
              src={imageUrl}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />

            {/* Discount Badge */}
            {/* {originalPrice && originalPrice > price && (
              <div className="absolute top-3 left-3">
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-sm">
                  -{Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF
                </span>
              </div>
            )} */}

            {/* Wishlist Button */}
            {/* <button
              className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-50 hover:scale-110"
              onClick={(e) => e.stopPropagation()}
              aria-label="Add to wishlist"
            >
              <Heart className="w-4 h-4 text-gray-400 hover:text-red-500 transition-colors" />
            </button> */}

            {/* Quick Add - hover overlay */}
            {/* <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
              <button
                onClick={handleAddToCart}
                className="w-full bg-[#FFD814] hover:bg-[#F7CA00] text-gray-900 font-semibold text-sm py-2.5 flex items-center justify-center gap-2 transition-colors duration-150"
              >
                <ShoppingCart className="w-4 h-4" />
                Quick Add
              </button>
            </div> */}
          </div>

          {/* Details Section */}
          <div className="p-3 flex flex-col flex-1">
            {/* Category Tag */}
            <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-500 mb-1">{categoryName}</span>

            {/* Product Name — 2 line clamp */}
            <h3 className="text-sm font-medium text-gray-800 leading-snug mb-2 line-clamp-2 min-h-[2.5rem]">
              {product.name}
            </h3>

            {/* Star Rating */}
            {/* <div className="flex items-center gap-1.5 mb-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const rating = parseFloat(product.average_rating) || 0;
                  return (
                    <Star
                      key={star}
                      className={`w-3 h-3 ${
                        star <= Math.round(rating)
                          ? 'text-[#FF9900] fill-[#FF9900]'
                          : 'text-gray-200 fill-gray-200'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="text-xs text-blue-600 hover:text-orange-500 cursor-pointer">
                ({product.review_count || 0})
              </span>
            </div> */}

            {/* Price Block */}
            <div className="mt-auto">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-lg font-bold text-gray-900">
                  LKR {typeof price === 'number' ? price.toLocaleString() : price}
                </span>
                {/* {originalPrice && originalPrice > price && (
                  <span className="text-xs text-gray-400 line-through">
                    LKR {typeof originalPrice === 'number' ? originalPrice.toLocaleString() : originalPrice}
                  </span>
                )} */}
              </div>
              {/* Free shipping badge */}
              {/* <p className="text-xs text-teal-600 font-medium mt-0.5">FREE Delivery</p> */}
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              className="mt-3 w-full bg-[#FFD814] hover:bg-[#F7CA00] active:bg-[#DDB10A] text-gray-900 text-sm font-semibold py-2 rounded-full transition-all duration-150 shadow-sm hover:shadow-md border border-[#FFC200] flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </button>
          </div>
        </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 font-['Inter',sans-serif]">
      {/* Hero Section with Search */}
      <section className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white py-20 animate-slide-up">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto text-center">
            <h1 className="text-5xl lg:text-6xl font-bold mb-6 font-['Poppins',sans-serif]">
              Discover Everything You Need
            </h1>
            <p className="text-xl mb-10 text-white/90">
              Browse through our entire collection of groceries, fashion, properties, and restaurants
            </p>
            
            {/* Search bar */}
            <div className="bg-white rounded-2xl p-4 max-w-4xl mx-auto shadow-2xl">
              <div className="flex flex-col md:flex-row items-center gap-4">
                {/* Category Dropdown */}

                <div className="flex-1 flex items-center w-full bg-gray-50 rounded-xl px-2 relative">
                    <Search className="w-6 h-6 text-gray-400 ml-2" />
                    <input
                      type="text"
                      placeholder="Search for products, properties, restaurants..."
                      value={searchQuery}
                      onChange={(e) => {
                          setSearchQuery(e.target.value);
                          if (e.target.value.length === 0) {
                              setShowSuggestions(false);
                          }
                      }}
                      onFocus={() => {
                          if (searchQuery.length > 1 && suggestions.length > 0) {
                              setShowSuggestions(true);
                          }
                      }}
                      onBlur={() => {
                          // Delay hiding to allow click event on suggestion to process
                          setTimeout(() => setShowSuggestions(false), 200);
                      }}
                      onKeyDown={handleKeyDown}
                      className="flex-1 bg-transparent border-0 focus:outline-none text-gray-700 placeholder-gray-400 py-3 px-3 text-lg"
                    />
                    
                    {/* Suggestions Dropdown */}
                    {showSuggestions && suggestions.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl z-50 border border-gray-100 overflow-hidden text-left">
                            {suggestions.map((suggestion) => (
                                <div 
                                    key={suggestion.id}
                                    className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-50 last:border-0"
                                    onClick={() => handleSuggestionClick(suggestion.id)}
                                >
                                    <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                                       <LazyImage 
                                           src={suggestion.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=100&fit=crop'} 
                                           alt={suggestion.name}
                                           className="w-full h-full object-cover"
                                       />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-medium text-gray-900 truncate">{suggestion.name}</h4>
                                        <p className="text-xs text-gray-500 truncate">{suggestion.description}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="font-bold text-blue-600 text-sm">
                                            LKR {suggestion.price || '0.00'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                
                <Button 
                  className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl text-lg font-semibold shadow-md h-12"
                  onClick={handleSearch}
                  disabled={isSearching}
                >
                  {isSearching ? 'Searching...' : 'Search'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recommendations Section - Hide when searching */}


      {/* Section Filters - Hide when searching */}
      {!hasSearched && (
          <section className="py-8 bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 font-['Poppins',sans-serif]">All Products</h2>
                  <p className="text-gray-600 mt-1">{products.length} items found</p>
                </div>
              </div>
            </div>
          </section>
      )}

      {/* Search Results Header */}
      {hasSearched && (
           <section className="py-8 bg-white border-b border-gray-100">
              <div className="container mx-auto px-4">
                <div className="flex items-center justify-between">
                   <div>
                       <h2 className="text-3xl font-bold text-gray-900 font-['Poppins',sans-serif]">Search Results</h2>
                       <p className="text-gray-600 mt-1">Found {products.length} results for "{searchQuery}"</p>
                   </div>
                   <Button variant="outline" onClick={handleClearSearch}>Clear Search</Button>
                </div>
              </div>
           </section>
      )}

      {/* Products Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
             <div className="flex justify-center items-center py-20">
                 <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
             </div>
          ) : products.length > 0 ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => renderProductCard(product))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="max-w-md mx-auto">
                <div className="bg-gray-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                  <Search className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-6">
                  We couldn't find any products matching "{searchQuery}". Try adjusting your search.
                </p>
                <Button 
                  onClick={handleClearSearch}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                >
                  Clear Search
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default ProductShowcase;
