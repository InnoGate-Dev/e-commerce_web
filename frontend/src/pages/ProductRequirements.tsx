"use client";
import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { requirementApi } from "@/lib/requirementApi";
import { searchApi } from "@/lib/searchApi";
import { Search, Loader2, ArrowRight, Filter, Clock, User, Package, TrendingUp, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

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

export default function ProductRequirements() {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [visibleCount, setVisibleCount] = useState(12);
  const [sortBy, setSortBy] = useState("latest");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRequirement, setSelectedRequirement] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Search state
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  
  // Suggestion state
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Search via API gateway when there's a query, otherwise get all requirements
  const { data: allRequirements = [], isLoading: allLoading } = useQuery({
    queryKey: ['requirements'],
    queryFn: async () => {
      // Fetch 100 items to keep search working client-side, 
      // but we will only render a few at a time.
      const response = await requirementApi.getAllRequirements(1, 12);
      return response.data?.requirements || [];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: !hasSearched, // Only fetch all when not searching
  });

  // Fetch suggestions when query changes
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (debouncedSearchQuery.trim().length > 1 && !hasSearched) {
        try {
          const suggestionList = await searchApi.getRequirementSuggestions(debouncedSearchQuery);
          setSuggestions(suggestionList);
          setShowSuggestions(suggestionList.length > 0);
        } catch (error) {
          console.error("Failed to fetch suggestions", error);
          setShowSuggestions(false);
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
      setSearchResults([]);
      return;
    }

    setShowSuggestions(false); // Hide suggestions when searching
    setIsSearching(true);
    setHasSearched(true);
    
    try {
      const response = await searchApi.searchRequirements(searchQuery);
      setSearchResults(response.results);
      
      if (response.results.length === 0) {
        console.log("No results found for:", searchQuery);
      }
    } catch (error) {
      console.error("Search failed:", error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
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
    setSearchResults([]);
    setShowSuggestions(false);
    setVisibleCount(12);
  };

  const isLoading = allLoading;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Map requirements to enhanced format with sorting and filtering
  const allPosts = useMemo(() => {
    // Use search results when searching, otherwise use all requirements
    let sourceData = hasSearched ? searchResults : allRequirements;
    
    let mapped = sourceData.map((req: any) => ({
      id: req.id,
      title: req.name,
      summary: req.description || "No description provided.",
      label: req.quantity ? `Qty: ${req.quantity}` : "Open Quantity",
      author: req.customer_name || "Anonymous",
      published: formatDate(req.created_at),
      url: "#", 
      category: req.category || "General",
      priority: req.priority || "medium",
      image: "https://images.unsplash.com/photo-1586769852044-692d6e3703f0?auto=format&fit=crop&q=80&w=400&h=300",
      createdAt: new Date(req.created_at),
    }));

    // Apply category filter (only when not searching)
    if (!hasSearched && filterCategory !== "all") {
      mapped = mapped.filter((post: any) => post.category.toLowerCase() === filterCategory.toLowerCase());
    }

    // Apply sorting (only when not searching)
    if (!hasSearched) {
      mapped.sort((a: any, b: any) => {
        switch (sortBy) {
          case "latest":
            return b.createdAt.getTime() - a.createdAt.getTime();
          case "oldest":
            return a.createdAt.getTime() - b.createdAt.getTime();
          case "name":
            return a.title.localeCompare(b.title);
          default:
            return 0;
        }
      });
    }

    return mapped;
  }, [searchResults, allRequirements, hasSearched, filterCategory, sortBy]);

  // Client-side pagination: only render the visible subset
  const visiblePosts = useMemo(() => {
    return allPosts.slice(0, visibleCount);
  }, [allPosts, visibleCount]);

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 12);
  };

  const handleSuggestionClick = (suggestion: any) => {
    setSearchQuery(suggestion.name || suggestion.title);
    setShowSuggestions(false);
    handleSearch();
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (value.length === 0) {
      setShowSuggestions(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        {/* Hero Section Skeleton */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
            <div className="absolute inset-0 bg-black/10">
              <div className="absolute inset-0 bg-gradient-to-br from-transparent via-black/5 to-black/20" />
            </div>
            <div className="absolute top-20 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
          </div>
          
          <div className="relative z-10 text-white py-24 lg:py-32">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto text-center">
                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-4 py-2 mb-6 animate-pulse">
                  <div className="w-4 h-4 bg-white/50 rounded-full" />
                  <div className="w-32 h-4 bg-white/50 rounded" />
                  <div className="w-4 h-4 bg-white/50 rounded-full" />
                </div>
                
                <div className="space-y-4">
                  <div className="h-12 w-3/4 mx-auto bg-white/20 rounded-lg animate-pulse" />
                  <div className="h-6 w-full max-w-2xl mx-auto bg-white/20 rounded animate-pulse" />
                </div>
                
                <div className="mt-8">
                  <div className="w-48 h-12 mx-auto bg-white/20 rounded-xl animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Search and Filters Skeleton */}
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="w-full lg:w-96">
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 bg-gray-300 rounded-full animate-pulse" />
                <div className="w-full h-12 bg-gray-200 rounded-xl animate-pulse" />
              </div>
            </div>
            <div className="flex gap-2">
              <div className="w-32 h-10 bg-gray-200 rounded-lg animate-pulse" />
              <div className="w-32 h-10 bg-gray-200 rounded-lg animate-pulse" />
            </div>
          </div>
        </div>

        {/* Cards Skeleton */}
        <div className="container mx-auto px-4 pb-16">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-lg overflow-hidden animate-fade-scale">
                <div className="aspect-16/9 bg-gray-200 animate-pulse" />
                <div className="p-6 space-y-4">
                  <div className="space-y-2">
                    <div className="h-6 w-3/4 bg-gray-200 rounded animate-pulse" />
                    <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
                      <div className="w-20 h-4 bg-gray-200 rounded animate-pulse" />
                    </div>
                    <div className="w-16 h-6 bg-gray-200 rounded-full animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Enhanced card component
  const RequirementCard = ({ post }: { post: any }) => {
    const getPriorityColor = (priority: string) => {
      switch (priority) {
        case 'high': return 'bg-red-100 text-red-700 border-red-200';
        case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        case 'low': return 'bg-green-100 text-green-700 border-green-200';
        default: return 'bg-gray-100 text-gray-700 border-gray-200';
      }
    };

    return (
      <Card 
        className="group overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-white rounded-2xl hover:-translate-y-2 cursor-pointer"
        onClick={() => {
          setSelectedRequirement(post);
          setIsDialogOpen(true);
        }}
      >
        <div className="relative pt-6 px-6">
          {/* Priority Badge */}
          <div className="flex justify-between items-start mb-4">
            <span className={cn(
              "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium border backdrop-blur-sm",
              getPriorityColor(post.priority)
            )}>
              {post.priority.charAt(0).toUpperCase() + post.priority.slice(1)} Priority
            </span>

            <span className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full text-xs font-medium border border-gray-200">
              {post.category}
            </span>
          </div>
        </div>
        
        <CardContent className="p-6">
          <div className="mb-4">
            <h3 className="font-bold text-xl text-gray-900 font-['Poppins',sans-serif] line-clamp-2 group-hover:text-blue-600 transition-colors mb-3">
              {post.title}
            </h3>
            <p className="text-gray-600 text-sm line-clamp-3 mb-4 leading-relaxed">
              {post.summary}
            </p>
            
            {/* Quantity Label */}
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-sm font-medium mb-4">
              <Package className="w-4 h-4" />
              {post.label}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-gray-900 text-sm">{post.author}</p>
                <div className="flex items-center gap-1 text-gray-500 text-xs">
                  <Clock className="w-3 h-3" />
                  {post.published}
                </div>
              </div>
            </div>
            
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105">
              View Details
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Modern Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
          <div className="absolute inset-0 bg-black/10">
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-black/5 to-black/20" />
          </div>
          {/* Animated background elements */}
          <div className="absolute top-20 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
          <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-500" />
        </div>
        
        <div className="relative z-10 text-white py-24 lg:py-32">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto text-center">
              {/* Hero Badge */}
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-4 py-2 mb-6 animate-fade-down">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-medium">Community Marketplace</span>
                <TrendingUp className="w-4 h-4" />
              </div>
              
              <h1 className="text-5xl lg:text-7xl font-bold mb-6 font-['Poppins',sans-serif] leading-tight animate-fade-up">
                Product
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-300">
                  Requirements
                </span>
              </h1>
              <p className="text-xl lg:text-2xl mb-12 text-white/90 max-w-3xl mx-auto animate-fade-up delay-200 leading-relaxed">
                Browse through products requested by our community. Sellers can find opportunities and connect with potential buyers.
              </p>
              
              {/* CTA Button */}
              <div className="animate-fade-up delay-400">
                <Button 
                  className="bg-white text-blue-600 hover:bg-gray-50 px-8 py-4 rounded-xl text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-200 hover:scale-105"
                  asChild
                >
                  <a href="/user/dashboard" target="_blank">
                    <Sparkles className="w-5 h-5 mr-2" />
                    Post a Requirement
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filters Section */}
      <section className="py-8 bg-white/50 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* Enhanced Search Bar */}
            <div className="w-full lg:w-96 relative">
              <div className="flex items-center w-full bg-gray-50 rounded-xl px-2 relative">
                <Search className="w-5 h-5 text-gray-400 ml-2" />
                <input
                  type="text"
                  placeholder="Search requirements..."
                  value={searchQuery}
                  onChange={handleSearchInputChange}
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
                  className="flex-1 bg-transparent border-0 focus:outline-none text-gray-700 placeholder-gray-400 py-3 px-3"
                />
                {searchQuery && (
                  <button
                    onClick={handleClearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              
              {/* Suggestions Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
                  <div className="max-h-60 overflow-y-auto">
                    {suggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100 last:border-0"
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                          <img 
                            src={suggestion.image_url || 'https://images.unsplash.com/photo-1586769852044-692d6e3703f0?auto=format&fit=crop&q=80&w=40&h=40'} 
                            alt={suggestion.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 truncate">{suggestion.name}</h4>
                          <p className="text-xs text-gray-500 truncate">{suggestion.description}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-gray-400">
                            {suggestion.quantity ? `Qty: ${suggestion.quantity}` : 'Open Qty'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Filters */}
            <div className="flex items-center gap-3">
              <Button 
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-xl"
                onClick={handleSearch}
                disabled={isSearching}
              >
                {isSearching ? 'Searching...' : 'Search'}
              </Button>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40 h-10 bg-white border-gray-200 rounded-lg">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="latest">Latest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="name">Name (A-Z)</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-40 h-10 bg-white border-gray-200 rounded-lg">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="electronics">Electronics</SelectItem>
                  <SelectItem value="clothing">Clothing</SelectItem>
                  <SelectItem value="food">Food</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="h-10 px-3 rounded-lg"
              >
                <Filter className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Results Count */}
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              {hasSearched ? (
                <>
                  Found <span className="font-semibold text-gray-900">{allPosts.length}</span> results for{' '}
                  <span className="font-medium text-blue-600">"{searchQuery}"</span>
                </>
              ) : (
                <>
                  Showing <span className="font-semibold text-gray-900">{visiblePosts.length}</span> of{' '}
                  <span className="font-semibold text-gray-900">{allPosts.length}</span> requirements
                </>
              )}
            </p>
            {hasSearched && (
              <Button 
                variant="outline" 
                onClick={handleClearSearch}
                className="text-sm"
              >
                Clear Search
              </Button>
            )}
          </div>
        </div>
      </section>
      {/* Requirements Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {visiblePosts.length > 0 ? (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {visiblePosts.map((post: any, index: number) => (
                  <div 
                    key={post.id} 
                    className="animate-fade-scale"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <RequirementCard post={post} />
                  </div>
                ))}
              </div>
              
              {/* Load More Button */}
              {visiblePosts.length < allPosts.length && (
                <div className="flex justify-center mt-12">
                  <Button 
                    variant="outline" 
                    onClick={handleLoadMore} 
                    size="lg"
                    className="px-8 py-3 rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 group"
                  >
                    <Loader2 className="mr-2 h-4 w-4 animate-spin hidden group-hover:block" />
                    Load More
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            /* Empty State */
            <div className="text-center py-20">
              <div className="max-w-md mx-auto">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {hasSearched ? 'No results found' : 'No requirements found'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {hasSearched 
                    ? `We couldn't find any requirements matching "${searchQuery}". Try adjusting your search.`
                    : "No requirements have been posted yet. Be the first to post a requirement!"
                  }
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  {hasSearched ? (
                    <Button 
                      variant="outline" 
                      onClick={handleClearSearch}
                      className="px-6 py-2 rounded-lg"
                    >
                      Clear Search
                    </Button>
                  ) : null}
                  <Button 
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg"
                    asChild
                  >
                    <a href="/user/dashboard" target="_blank">
                      Post a Requirement
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>


      {/* Requirement Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          {selectedRequirement && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 mb-2">
                  <span className={cn(
                    "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
                    selectedRequirement.priority === 'high' ? 'bg-red-100 text-red-700 border-red-200' :
                    selectedRequirement.priority === 'medium' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                    'bg-green-100 text-green-700 border-green-200'
                  )}>
                    {selectedRequirement.priority.charAt(0).toUpperCase() + selectedRequirement.priority.slice(1)} Priority
                  </span>
                  <span className="bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-full text-xs font-medium border border-gray-200">
                    {selectedRequirement.category}
                  </span>
                </div>
                <DialogTitle className="text-2xl font-bold text-gray-900">
                  {selectedRequirement.title}
                </DialogTitle>
                <div className="flex items-center gap-4 text-sm text-gray-500 mt-2">
                  <div className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    <span>{selectedRequirement.author}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{selectedRequirement.published}</span>
                  </div>
                </div>
              </DialogHeader>
              
              <div className="py-4 space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
                  <p className="text-gray-600 whitespace-pre-wrap">
                    {selectedRequirement.summary}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl">
                  <div>
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</span>
                    <div className="flex items-center gap-2 mt-1">
                      <Package className="w-4 h-4 text-blue-600" />
                      <span className="font-medium text-gray-900">{selectedRequirement.label}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Posted Date</span>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-4 h-4 text-purple-600" />
                      <span className="font-medium text-gray-900">{selectedRequirement.published}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-4 pt-4 border-t">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Close
                </Button>
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                  Contact Buyer
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
