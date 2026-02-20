import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ArrowLeft, Home, ChevronRight, Star } from "lucide-react";
import { ProductDetail1 } from "@/components/product-detail1";
import { Reviews1 } from "@/components/reviews1";
import { Button } from "@/components/ui/button";
import { RecommendationList } from "@/components/RecommendationList";
import { useEffect, useState } from "react";
import { productApi, Product } from "@/lib/productApi";
import { reviewApi, ProductReview } from "@/lib/reviewApi";
import { authService } from "@/lib/auth/auth";
import { useAuth } from "@/contexts/AuthContext";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { cartApi } from "@/lib/cartApi";
import { toast } from "@/components/ui/sonner";
import { triggerCartUpdate } from "@/lib/cartEvents";

const Full_product_details = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const currentUserId = authService.getUserSession()?.user?.id;
  const isProductOwner = !!(product && currentUserId && product.seller_id === currentUserId);

  const fetchReviews = async (productId: string) => {
    const data = await reviewApi.getProductReviews(productId);
    if (data?.reviews) setReviews(data.reviews);
  };

  const handleAddToCart = async () => {
    if (!product) return;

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

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authService.isAuthenticated()) {
      navigate("/login", { state: { from: location.pathname } });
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

  useEffect(() => {
    if (!id) return;
    setReviews([]);
    setReviewComment("");
    setReviewRating(5);

    const stateProduct = (location.state as any)?.product as Product | undefined;
    if (stateProduct && stateProduct.id === id) {
      setProduct(stateProduct);
      setLoading(false);
      fetchReviews(id);
    } else {
      setProduct(null);
      setLoading(true);
      const fetchProduct = async () => {
        try {
          const fetched = await productApi.getProduct(id);
          setProduct(fetched);
        } catch (err) {
          console.error("Failed to fetch product", err);
        } finally {
          setLoading(false);
        }
      };
      fetchProduct().then(() => fetchReviews(id));
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Product not found</h2>
        <Button onClick={() => navigate("/productshowcase")} className="bg-orange-500 hover:bg-orange-600">
          Back to Products
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Breadcrumb Bar ── */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="container max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <nav className="flex items-center gap-1 text-sm text-gray-500 flex-wrap">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-1 hover:text-orange-500 transition-colors"
            >
              <Home className="h-3.5 w-3.5" /> Home
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-gray-300" />
            <button
              onClick={() => navigate("/productshowcase")}
              className="hover:text-orange-500 transition-colors"
            >
              Products
            </button>
            {product.category_name && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-gray-300" />
                <span>{product.category_name}</span>
              </>
            )}
            <ChevronRight className="h-3.5 w-3.5 text-gray-300" />
            <span className="text-gray-800 font-medium truncate max-w-[180px]">{product.name}</span>
          </nav>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
            className="gap-1.5 text-gray-600 hover:text-orange-600 hover:bg-orange-50"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        </div>
      </div>

      {/* ── Alibaba-style Product Detail ── */}
      <div className="bg-white shadow-sm">
        <ProductDetail1 product={product} onAddToCart={handleAddToCart} />
      </div>

      {/* ── Review Section ── */}
      <div className="container max-w-7xl mx-auto px-4 py-10 space-y-8">
        {/* Write a Review */}
        {!isProductOwner && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-4">
              <h2 className="text-white font-bold text-lg">Share Your Experience</h2>
              <p className="text-orange-100 text-sm">Your feedback helps other buyers make better decisions</p>
            </div>
            <form onSubmit={handleSubmitReview} className="p-6 space-y-5">
              {/* Star rating picker */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">Your Rating</Label>
                <div className="flex items-center gap-1">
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
                            ? "fill-orange-400 stroke-orange-400"
                            : "fill-gray-100 stroke-gray-300"
                        )}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-500">
                    {reviewRating > 0 ? `${reviewRating} out of 5 stars` : "Select a rating"}
                  </span>
                </div>
              </div>

              {/* Comment */}
              <div className="space-y-1.5">
                <Label htmlFor="review-comment" className="text-sm font-semibold text-gray-700">
                  Detailed Review
                </Label>
                <Textarea
                  id="review-comment"
                  placeholder="What did you like or dislike about this product?"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="min-h-[110px] resize-none border-gray-200 focus-visible:ring-orange-400"
                />
                <p className="text-xs text-gray-400 text-right">{reviewComment.length} characters</p>
              </div>

              <Button
                type="submit"
                disabled={submitting || reviewRating === 0}
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8"
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          </div>
        )}

        {isProductOwner && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-6 py-4 text-sm text-amber-700">
            You are the owner of this product and cannot submit a review for it.
          </div>
        )}

        {/* Reviews display */}
        <Reviews1
          className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6"
          reviews={reviews.map((r) => ({
            id: r.id,
            rating: r.rating,
            title: "",
            content: r.comment ?? "",
            author: { name: r.customer_name ?? "Anonymous" },
            date: new Date(r.created_at).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            }),
          }))}
        />
      </div>

      {/* ── Amazon-style "You May Also Like" ── */}
      <div className="bg-white border-t border-gray-200 py-10">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Customers Also Viewed</h2>
              <p className="text-sm text-gray-500 mt-1">Based on this product</p>
            </div>
            <button
              onClick={() => navigate("/productshowcase")}
              className="text-sm text-blue-600 hover:underline flex items-center gap-1"
            >
              See all products <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <RecommendationList currentProductId={product.id} limit={6} />
        </div>
      </div>
    </div>
  );
};

export default Full_product_details;
