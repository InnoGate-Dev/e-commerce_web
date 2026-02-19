import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ArrowLeft, Home, ChevronRight, Star } from "lucide-react";
import { ProductDetail1 } from "@/components/product-detail1";
import { Reviews1 } from "@/components/reviews1";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { RecommendationList } from "@/components/RecommendationList";
import { useEffect, useState } from "react";
import { productApi, Product } from "@/lib/productApi";
import { reviewApi, ProductReview } from "@/lib/reviewApi";
import { authService } from "@/lib/auth/auth";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { cartApi } from "@/lib/cartApi";
import { toast } from "@/components/ui/sonner";
import { triggerCartUpdate } from '@/lib/cartEvents';

const Full_product_details = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Determine if the current user is the product owner (sellers can't review their own product)
  const currentUserId = authService.getUserSession()?.user?.id;
  const isProductOwner = !!(product && currentUserId && product.seller_id === currentUserId);

  const fetchReviews = async (productId: string) => {
    const data = await reviewApi.getProductReviews(productId);
    if (data?.reviews) setReviews(data.reviews);
  };
  const handleAddToCart = async () => {
    if (!product) return;
    try {
      await cartApi.addToCart(product.id.toString(), 1);
      triggerCartUpdate();
      toast.success(`${product.name} added to cart`);
    } catch (error) {
      console.error("Failed to add to cart:", error);
      toast.error("Failed to add to cart");
    }
  };
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check if user is logged in
    if (!authService.isAuthenticated()) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    if (!id) return;
    setSubmitting(true);
    const created = await reviewApi.createReview(id, {
      rating: reviewRating,
      comment: reviewComment || undefined,
    });
    if (created) {
      setReviewComment("");
      setReviewRating(5);
      await fetchReviews(id);
    }
    setSubmitting(false);
  };

  // Re-run every time the product ID changes (e.g. clicking a recommendation)
  useEffect(() => {
    if (!id) return;

    // Reset state for the new product
    setReviews([]);
    setReviewComment("");
    setReviewRating(5);

    const stateProduct = (location.state as any)?.product as Product | undefined;

    // Use location.state product only if it matches the current id
    if (stateProduct && stateProduct.id === id) {
      setProduct(stateProduct);
      setLoading(false);
      fetchReviews(id);
    } else {
      setProduct(null);
      setLoading(true);
      const fetchProduct = async () => {
        try {
          const fetchedProduct = await productApi.getProduct(id);
          setProduct(fetchedProduct);
        } catch (error) {
          console.error("Failed to fetch product", error);
        } finally {
          setLoading(false);
        }
      };
      fetchProduct().then(() => fetchReviews(id));
    }
  }, [id]);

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
        
        <ProductDetail1 
          className="py-12 md:py-16" 
          product={product} 
          onAddToCart={handleAddToCart}
        />
      </div>

      {/* Separator with Gradient */}
      <div className="container max-w-7xl">
        <div className="relative py-8">
          <Separator className="bg-gradient-to-r from-transparent via-border to-transparent" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-4">
            <span className="text-sm font-semibold text-muted-foreground">
              CUSTOMER REVIEWS & COMMENTS 
            </span>
          </div>
        </div>
      </div>

      <div className="container max-w-3xl mx-auto px-4 mb-12">
        {isProductOwner ? (
          <Card className="shadow-lg border-primary/10 bg-card/50 backdrop-blur-sm">
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground text-sm">
                You are the owner of this product and cannot submit a review for it.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-lg border-primary/10 bg-card/50 backdrop-blur-sm">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold tracking-tight">Share Your Experience</CardTitle>
              <p className="text-sm text-muted-foreground italic">Your feedback helps others make better choices</p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitReview} className="space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-col items-center gap-3">
                    <Label className="text-base font-semibold">Your Rating</Label>
                    <div className="flex items-center gap-1 group">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="transition-transform hover:scale-110 focus:outline-none"
                        >
                          <Star
                            className={cn(
                              "h-8 w-8 transition-colors",
                              (hoverRating || reviewRating) >= star
                                ? "fill-yellow-400 stroke-yellow-400"
                                : "fill-muted/20 stroke-muted-foreground/30 hover:stroke-yellow-400"
                            )}
                          />
                        </button>
                      ))}
                    </div>
                    <span className="text-sm font-medium text-muted-foreground animate-in fade-in slide-in-from-top-1">
                      {reviewRating > 0 ? `${reviewRating} out of 5 stars` : "Select a rating"}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="review-comment" className="text-base font-semibold">
                      Detailed Review
                    </Label>
                    <Textarea
                      id="review-comment"
                      placeholder="Tell us what you liked or disliked about this product..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="min-h-[120px] resize-none border-primary/20 focus-visible:ring-primary shadow-inner"
                    />
                    <p className="text-xs text-muted-foreground text-right italic">
                      {reviewComment.length} characters
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-center pt-2">
                  <Button
                    type="submit"
                    disabled={submitting || reviewRating === 0}
                    className="w-full sm:w-auto px-12 py-6 text-lg font-semibold bg-primary hover:bg-primary/90 shadow-md hover:shadow-lg transition-all"
                  >
                    {submitting ? "Submitting..." : "Submit My Review"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Reviews Section */}
      <div className="relative pb-16">
        <Reviews1
          className="py-0"
          reviews={reviews.map((r) => ({
            id: r.id,
            rating: r.rating,
            title: "",
            content: r.comment ?? "",
            author: { name: r.customer_name ?? "Anonymous" },
            date: new Date(r.created_at).toLocaleDateString("en-US", {
              year: "numeric", month: "short", day: "numeric",
            }),
          }))}
        />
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
            <RecommendationList currentProductId={product.id} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Full_product_details;
