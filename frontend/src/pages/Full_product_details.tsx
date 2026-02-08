import { useNavigate } from "react-router-dom";
import { ArrowLeft, Home, ChevronRight } from "lucide-react";
import { ProductDetail1 } from "@/components/product-detail1";
import { Reviews1 } from "@/components/reviews1";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { RecommendationList } from "@/components/RecommendationList";

const Full_product_details = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Breadcrumb Navigation */}
      <div className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-30 shadow-sm">
        <div className="container max-w-7xl py-4">
          <div className="flex items-center justify-between">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/")}
                className="gap-2 hover:bg-primary/10"
              >
                <Home className="h-4 w-4" />
                Home
              </Button>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/explore")}
                className="gap-2 hover:bg-primary/10"
              >
                Explore
              </Button>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground font-medium">Product Details</span>
            </nav>

            {/* Back Button */}
            <Button
              variant="outline"
              onClick={() => navigate(-1)}
              className="gap-2 hover:bg-primary/10 hover:border-primary transition-all"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>
        </div>
      </div>

      {/* Product Detail Section */}
      <div className="relative">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10" />
        
        <ProductDetail1 className="py-12 md:py-16" />
      </div>

      {/* Separator with Gradient */}
      <div className="container max-w-7xl">
        <div className="relative py-8">
          <Separator className="bg-gradient-to-r from-transparent via-border to-transparent" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-4">
            <span className="text-sm font-semibold text-muted-foreground">
              CUSTOMER REVIEWS
            </span>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="relative pb-16">
        <Reviews1 className="py-0" />
      </div>

      {/* Related Products Section Placeholder */}
      <div className="border-t bg-muted/30">
        <div className="container max-w-7xl py-16">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight mb-4">
              You May Also Like
            </h2>
            <p className="text-muted-foreground mb-8">
              Discover similar products that match your style
            </p>
            {/* Placeholder for related products carousel */}
            <RecommendationList />
            {/* 
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="aspect-square bg-card border-2 border-dashed border-border rounded-lg flex items-center justify-center"
                >
                  <span className="text-sm text-muted-foreground">
                    Related Product {i}
                  </span>
                </div>
              ))}
            </div> 
            */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Full_product_details;
