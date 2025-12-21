import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, MessageSquare, ThumbsUp } from "lucide-react";
import { toast } from "sonner";

const API_BASE_URL = 'http://localhost:8080/api';

interface ProductReview {
  id: string;
  product_id: string;
  customer_id: string;
  rating: number;
  comment?: string;
  created_at: string;
  customer_name?: string;
}

export default function ReviewsSection() {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    average: 0,
    positive: 0,
  });

  useEffect(() => {
    fetchProductsAndReviews();
  }, []);

  const fetchProductsAndReviews = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      // First, get all products for shops owned by this seller
      const shopsResponse = await axios.get(`${API_BASE_URL}/shops/my-shops`, {
        params: { page: 1, limit: 100 },
        headers: { Authorization: `Bearer ${token}` },
      });

      const shops = shopsResponse.data.shops || [];
      let allReviews: ProductReview[] = [];

      // For each shop, get products and their reviews
      for (const shop of shops) {
        const productsResponse = await axios.get(`${API_BASE_URL}/products`, {
          params: { shop_id: shop.id },
          headers: { Authorization: `Bearer ${token}` },
        });

        const products = productsResponse.data.products || [];

        // Fetch reviews for each product
        for (const product of products) {
          try {
            const reviewsResponse = await axios.get(
              `${API_BASE_URL}/products/${product.id}/reviews`,
              {
                params: { limit: 100 },
                headers: { Authorization: `Bearer ${token}` },
              }
            );

            const productReviews = reviewsResponse.data.reviews || [];
            allReviews = [...allReviews, ...productReviews];
          } catch (error) {
            // Product might not have reviews, continue
            console.log(`No reviews for product ${product.id}`);
          }
        }
      }

      setReviews(allReviews);

      // Calculate statistics
      if (allReviews.length > 0) {
        const totalRating = allReviews.reduce((sum, review) => sum + review.rating, 0);
        const avgRating = totalRating / allReviews.length;
        const positiveReviews = allReviews.filter(review => review.rating >= 4).length;

        setStats({
          total: allReviews.length,
          average: avgRating,
          positive: positiveReviews,
        });
      }
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
      toast.error("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading reviews...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Reviews</h2>
        <p className="text-muted-foreground">
          Manage product reviews and ratings
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Average Rating
            </CardTitle>
            <CardDescription>Overall product rating</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.average.toFixed(1)}</p>
            <p className="text-sm text-muted-foreground mt-1">out of 5</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-blue-500" />
              Total Reviews
            </CardTitle>
            <CardDescription>Reviews received</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ThumbsUp className="h-5 w-5 text-green-500" />
              Positive
            </CardTitle>
            <CardDescription>4+ star ratings</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.positive}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Reviews</CardTitle>
          <CardDescription>Latest customer feedback</CardDescription>
        </CardHeader>
        <CardContent>
          {reviews.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Star className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No reviews yet</p>
              <p className="text-sm mt-2">Product reviews will appear here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.slice(0, 10).map((review) => (
                <div
                  key={review.id}
                  className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {renderStars(review.rating)}
                        <Badge variant="secondary">{review.rating}/5</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        By: {review.customer_name || 'Anonymous'}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(review.created_at)}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-sm mt-2">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
