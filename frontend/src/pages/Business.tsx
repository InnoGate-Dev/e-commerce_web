import { useState, useEffect } from "react";
import { shopApi, Shop } from "@/lib/shopApi";
import { searchApi, ShopSearchResult } from "@/lib/searchApi";
import { Blog7 } from "@/components/blog7";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Business() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ShopSearchResult[] | null>(null);

  useEffect(() => {
    fetchShops();
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    
    setLoading(true);
    try {
      const response = await searchApi.searchShops(searchQuery);
      setSearchResults(response.results);
    } catch (error) {
      console.error("Failed to search shops:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchShops = async () => {
    try {
      setLoading(true);
      const response = await shopApi.getAllShops({ limit: 100 });
      console.log("API Response:", response);
      console.log("Shops array:", response.shops);
      console.log("Number of shops:", response.shops?.length || 0);
      setShops(response.shops || []);
    } catch (error) {
      console.error("Failed to fetch shops:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Map shops or search results to Blog7 post format
  const posts = searchResults 
    ? searchResults.map((shop) => ({
        id: shop.id,
        title: shop.name,
        summary: shop.description || "No description provided.",
        label: "Business",
        author: "Verified Seller", // Placeholder as search API doesn't return seller name
        published: "Recent", // Placeholder
        url: "#",
        image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800&h=600", // Placeholder
      }))
    : shops.map((shop) => ({
        id: shop.id,
        title: shop.shop_name,
        summary: shop.description || "No description provided.",
        label: "Business",
        author: shop.seller_name || "Verified Seller",
        published: formatDate(shop.created_at),
        url: "#", 
        image: shop.banner || shop.logo || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800&h=600",
      }));

  console.log("Posts for Blog7:", posts);
  console.log("Posts length:", posts.length);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
       <div className="container mx-auto pt-8 px-4 lg:px-16">
        <div className="flex gap-2 max-w-md ml-auto">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search businesses..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-9"
            />
          </div>
          <Button onClick={handleSearch} size="sm">Search</Button>
          {searchResults && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                setSearchQuery("");
                setSearchResults(null);
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </div>
      <Blog7
        tagline="Our Partners"
        heading={searchResults ? `Search Results for "${searchQuery}"` : "Business Directory"}
        description="Explore our network of trusted businesses and shops. Find the products you love from sellers you can trust."
        buttonText="Register Your Business"
        buttonUrl="/register"
        posts={posts}
      />

    </div>
  );
}
