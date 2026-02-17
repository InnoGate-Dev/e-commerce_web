import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ArrowLeft, Home, ChevronRight } from "lucide-react";
import { ProductDetail1 } from "@/components/product-detail1";
import { Reviews1 } from "@/components/reviews1";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { RecommendationList } from "@/components/RecommendationList";
import { useEffect, useState } from "react";
import { productApi, Product } from "@/lib/productApi";

const Full_product_details = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [product, setProduct] = useState<Product | null>((location.state as any)?.product || null);
  const [loading, setLoading] = useState(!product && !!id);

  useEffect(() => {
    const fetchProduct = async () => {
        if (!id) return;
        
        // If we already have product data from navigation state, we might still want to refresh it
        // or just use it. For now, if we don't have it, fetch it.
        if (!product) {
            setLoading(true);
            try {
                const fetchedProduct = await productApi.getProduct(id);
                setProduct(fetchedProduct);
            } catch (error) {
                console.error("Failed to fetch product", error);
            } finally {
                setLoading(false);
            }
        }
    };

    fetchProduct();
  }, [id, product]);

  if (loading) {
      return (
          <div className="min-h-screen flex justify-center items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
      );
  }

  if (!product) {
      return (
          <div className="min-h-screen flex flex-col justify-center items-center">
              <h2 className="text-2xl font-bold mb-4">Product not found</h2>
              <Button onClick={() => navigate('/productshowcase')}>Back to Products</Button>
          </div>
      );
  }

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
                onClick={() => navigate("/productshowcase")}
                className="gap-2 hover:bg-primary/10"
              >
                Products
              </Button>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground font-medium truncate max-w-[200px]">{product.name}</span>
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
        
        <ProductDetail1 className="py-12 md:py-16" product={product} />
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default Full_product_details;
