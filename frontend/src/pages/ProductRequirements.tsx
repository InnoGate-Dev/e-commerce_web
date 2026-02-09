import { useState, useEffect, useMemo } from "react";
import { requirementApi, Requirement } from "@/lib/requirementApi";
import { Blog7 } from "@/components/blog7";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function ProductRequirements() {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchRequirements();
  }, []);

  const fetchRequirements = async () => {
    try {
      setLoading(true);
      const response = await requirementApi.getAllRequirements(1, 100);
      setRequirements(response.data?.requirements || []);
    } catch (error) {
      console.error("Failed to fetch requirements:", error);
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

  // Map requirements to Blog7 post format
  const posts = useMemo(() => {
    const mapped = requirements.map((req) => ({
      id: req.id,
      title: req.name,
      summary: req.description || "No description provided.",
      label: req.quantity ? `Qty: ${req.quantity}` : "Open Quantity",
      author: req.customer_name || "Anonymous",
      published: formatDate(req.created_at),
      url: "#", 
      image: "https://images.unsplash.com/photo-1586769852044-692d6e3703f0?auto=format&fit=crop&q=80&w=800&h=600",
    }));

    if (!searchQuery) return mapped;

    const lowerQuery = searchQuery.toLowerCase();
    return mapped.filter(post => 
      post.title.toLowerCase().includes(lowerQuery) || 
      post.summary.toLowerCase().includes(lowerQuery)
    );
  }, [requirements, searchQuery]);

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
        <div className="relative max-w-md ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search requirements..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>
      <Blog7
        tagline="Community Marketplace"
        heading="Product Requirements"
        description="Browse through the list of products requested by our community. If you are a seller, you can find opportunities here."
        buttonText="Post a Requirement"
        buttonUrl="/user/dashboard"
        posts={posts}
      />
    </div>
  );
}
