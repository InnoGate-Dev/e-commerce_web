import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Star, Heart, Search, Plus, ShoppingBag, 
  MapPin, Phone 
} from 'lucide-react';

import { searchApi, ProductSearchResult } from '@/lib/searchApi';
import { productApi } from '@/lib/productApi';
import { toast } from "sonner"
import { useNavigate } from 'react-router-dom';
import LazyImage from '@/components/ui/LazyImage';
import { cartApi } from '@/lib/cartApi';
import { triggerCartUpdate } from '@/lib/cartEvents';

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


  // Render different card types based on category/section
  const renderProductCard = (product: any) => {
    // Determine type/style based on category name if available, or fallback to default
    const categoryName = product.category_name || product.section || 'General';
    const isFashion = categoryName.toLowerCase().includes('fashion') || categoryName.toLowerCase().includes('clothing');
    const isProperty = categoryName.toLowerCase().includes('property') || categoryName.toLowerCase().includes('real estate');
    const isRestaurant = categoryName.toLowerCase().includes('restaurant') || categoryName.toLowerCase().includes('food') || categoryName.toLowerCase().includes('meal');
    
    // Common props
    const imageUrl = (product.images && product.images.length > 0) ? product.images[0] : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop';
    const price = product.retail_price || product.price || 0;
    const originalPrice = product.original_price || product.wholesale_price; // Just a guess for "original"
    
    const handleCardClick = () => {
        navigate(`/product/${product.id}`, { state: { product } });
    };

    const handleAddToCart = async (e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await cartApi.addToCart(product.id.toString(), 1);
            triggerCartUpdate();
            toast.success(`${product.name} added to cart`);
        } catch (error) {
            console.error("Failed to add to cart:", error);
            toast.error("Failed to add to cart");
        }
    };

    if (isFashion) {
      return (
        <Card 
            key={product.id} 
            className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-md animate-fade-scale cursor-pointer"
            onClick={handleCardClick}
        >
          <div className="relative h-64">
            <LazyImage 
              src={imageUrl} 
              alt={product.name}
              className="group-hover:scale-105 transition-transform duration-300"
            />
            
          </div>
          
          <CardContent className="p-4">
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-lg text-gray-900 truncate">{product.name}</h3>
                <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full font-medium">Fashion</span>
              </div>
              <p className="text-purple-600 text-sm font-medium truncate">{product.shop_name || 'Store'}</p>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-sm font-medium">{product.average_rating || 'New'}</span>
              </div>
              <span className="text-gray-300">•</span>
              <span className="text-sm text-gray-600">({product.review_count || 0})</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-gray-900">LKR {price}</span>
                 {originalPrice && originalPrice > price && (
                  <span className="text-sm text-gray-400 line-through">LKR {originalPrice}</span>
                )}
              </div>
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white" onClick={handleAddToCart}>
                <ShoppingBag className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }

    if (isProperty) {
      return (
        <Card 
            key={product.id} 
            className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-md animate-fade-scale cursor-pointer"
            onClick={handleCardClick}
        >
          <div className="relative h-48">
            <LazyImage 
              src={imageUrl} 
              alt={product.name}
              className="group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute top-3 left-3 flex gap-2">
              <span className="bg-indigo-600 text-white text-xs px-2 py-1 rounded-full font-medium">For Sale</span>
            </div>
            <button className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md hover:bg-gray-50 transition-colors" onClick={(e) => e.stopPropagation()}>
              <Heart className="w-4 h-4 text-gray-600" />
            </button>
            <div className="absolute bottom-3 left-3 bg-white rounded-lg px-3 py-1">
              <span className="text-lg font-bold text-indigo-600">
                LKR {price.toLocaleString()}
              </span>
            </div>
          </div>
          
          <CardContent className="p-4">
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-lg text-gray-900 truncate">{product.name}</h3>
                <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full font-medium">Property</span>
              </div>
              <div className="flex items-center text-gray-600 text-sm truncate">
                <MapPin className="w-4 h-4 mr-1" />
                <span>{product.description?.substring(0, 30) || 'Location details'}</span>
              </div>
            </div>



            <div className="border-t pt-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900 truncate">{product.seller_name || 'Agent'}</p>
                </div>
                <Button className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white" onClick={(e) => {
                    e.stopPropagation();
                    // Contact logic here
                }}>
                  <Phone className="w-4 h-4 mr-1" />
                  Contact
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    }

    if (isRestaurant) {
      return (
        <Card 
            key={product.id} 
            className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-md animate-fade-scale cursor-pointer"
            onClick={handleCardClick}
        >
          <div className="relative h-48">
            <LazyImage 
              src={imageUrl} 
              alt={product.name}
              className="group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          
          <CardContent className="p-4">
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-lg text-gray-900 truncate">{product.name}</h3>
                <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-medium">Restaurant</span>
              </div>
              <p className="text-blue-600 text-sm font-medium">{product.description?.substring(0, 40)}</p>
            </div>

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  <span className="text-sm font-medium">{product.average_rating || 'New'}</span>
                </div>
                <span className="text-gray-300">•</span>
                <span className="text-sm text-gray-600">({product.review_count || 0})</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Delivery available</span>
              </div>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white" onClick={(e) => {
                  e.stopPropagation(); // Order logic could also be add to cart or direct order
                  handleAddToCart(e);
              }}>
                Order Now
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }

    // Default / Groceries
    return (
        <Card 
            key={product.id} 
            className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-md bg-white animate-fade-scale cursor-pointer"
            onClick={handleCardClick}
        >
          <div className="relative h-48">
            <LazyImage 
              src={imageUrl} 
              alt={product.name}
              className="group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute top-3 left-3 flex flex-col gap-2">
               {/* Optional badges could go here if we had data for them */}
            </div>
            <button className="absolute top-3 right-3 bg-white bg-opacity-90 rounded-full p-2 shadow-md hover:bg-opacity-100 transition-all" onClick={(e) => e.stopPropagation()}>
              <Heart className="w-4 h-4 text-gray-600 hover:text-red-500" />
            </button>
          </div>
          
          <CardContent className="p-4">
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-lg text-gray-900 font-['Poppins',sans-serif] truncate">{product.name}</h3>
                <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium">Product</span>
              </div>
              <p className="text-green-600 text-sm font-medium truncate">{product.category_name || 'General'}</p>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-sm font-medium text-gray-700">{product.average_rating || 'New'}</span>
              </div>
              <span className="text-gray-300">•</span>
              <span className="text-sm text-gray-600">({product.review_count || 0})</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-gray-900">LKR {price}</span>
                  {originalPrice && originalPrice > price && (
                    <span className="text-sm text-gray-400 line-through">LKR {originalPrice}</span>
                  )}
                </div>
                <span className="text-xs text-gray-500">per unit</span>
              </div>
              <Button className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-4 py-2 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg" onClick={handleAddToCart}>
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
          </CardContent>
        </Card>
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
