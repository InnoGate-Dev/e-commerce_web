import { useState, useEffect } from "react";
import { shopApi, Shop } from "@/lib/shopApi";
import { Blog7 } from "@/components/blog7";
import { Loader2 } from "lucide-react";

export default function Business() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchShops();
  }, []);

  const fetchShops = async () => {
    try {
      setLoading(true);
      const response = await shopApi.getAllShops({ limit: 100 });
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

  // Map shops to Blog7 post format
  const posts = shops.map((shop) => ({
    id: shop.id,
    title: shop.shop_name,
    summary: shop.description || "No description provided.",
    label: "Business",
    author: shop.seller_name || "Verified Seller",
    published: formatDate(shop.created_at),
    url: "#", // Could link to shop details page if it existed
    image: shop.banner || shop.logo || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800&h=600",
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <Blog7
        tagline="Our Partners"
        heading="Business Directory"
        description="Explore our network of trusted businesses and shops. Find the products you love from sellers you can trust."
        buttonText="Register Your Business"
        buttonUrl="/register"
        
      />

    </div>
  );
}
