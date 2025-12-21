import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Star, Camera, ThumbsUp } from "lucide-react"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

export default function CustomerReviewsSection() {
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [rating, setRating] = useState(0)
  const [reviewText, setReviewText] = useState("")

  // Mock data
  const pendingReviews = [
    {
      id: 1,
      productId: 101,
      productName: "Premium Wireless Headphones",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop",
      purchaseDate: "2024-11-30",
      orderId: "ORD-2024-001",
    },
    {
      id: 2,
      productId: 102,
      productName: "Smart Watch Series 8",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop",
      purchaseDate: "2024-12-01",
      orderId: "ORD-2024-002",
    },
  ]

  const submittedReviews = [
    {
      id: 1,
      productName: "Leather Wallet - Brown",
      image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=200&h=200&fit=crop",
      rating: 5,
      comment: "Excellent quality! The leather is soft and the stitching is perfect. Highly recommend!",
      reviewDate: "2024-11-28",
      helpful: 12,
      photos: [],
    },
    {
      id: 2,
      productName: "Running Shoes - Nike",
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&h=200&fit=crop",
      rating: 4,
      comment: "Very comfortable for long runs. Good cushioning. Would give 5 stars if they came in more colors.",
      reviewDate: "2024-11-22",
      helpful: 8,
      photos: [],
    },
  ]

  const handleSubmitReview = () => {
    if (rating === 0) {
      toast.error("Please select a rating")
      return
    }
    if (reviewText.trim().length < 10) {
      toast.error("Please write at least 10 characters")
      return
    }

    toast.success("Review submitted successfully!")
    setSelectedProduct(null)
    setRating(0)
    setReviewText("")
  }

  const renderStars = (currentRating: number, interactive = false) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 ${
              star <= currentRating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            } ${interactive ? "cursor-pointer hover:fill-yellow-300 hover:text-yellow-300" : ""}`}
            onClick={() => interactive && setRating(star)}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-scale">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">My Reviews</h2>
        <p className="text-muted-foreground">
          Share your experience with products you've purchased
        </p>
      </div>

      {/* Pending Reviews */}
      {pendingReviews.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Waiting for Your Review
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingReviews.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-4 p-4 border rounded-lg"
                >
                  <img
                    src={product.image}
                    alt={product.productName}
                    className="w-20 h-20 object-cover rounded-md"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{product.productName}</h3>
                    <p className="text-sm text-muted-foreground">
                      Purchased on {new Date(product.purchaseDate).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Order #{product.orderId}
                    </p>
                  </div>
                  <Button onClick={() => setSelectedProduct(product)}>
                    Write Review
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submitted Reviews */}
      <Card>
        <CardHeader>
          <CardTitle>Your Reviews ({submittedReviews.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {submittedReviews.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Star className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>You haven't written any reviews yet</p>
            </div>
          ) : (
            <div className="space-y-6">
              {submittedReviews.map((review) => (
                <div key={review.id} className="border-b pb-6 last:border-0">
                  <div className="flex gap-4 mb-4">
                    <img
                      src={review.image}
                      alt={review.productName}
                      className="w-20 h-20 object-cover rounded-md"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">{review.productName}</h3>
                      <div className="flex items-center gap-2 mb-2">
                        {renderStars(review.rating)}
                        <span className="text-sm text-muted-foreground">
                          {new Date(review.reviewDate).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm mb-3">{review.comment}</p>
                      <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" className="text-muted-foreground">
                          <ThumbsUp className="h-4 w-4 mr-1" />
                          {review.helpful} found this helpful
                        </Button>
                        <Button variant="ghost" size="sm">
                          Edit Review
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Write a Review</DialogTitle>
            <DialogDescription>
              Share your thoughts about this product
            </DialogDescription>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-4">
              <div className="flex gap-4 p-4 bg-muted/50 rounded-lg">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.productName}
                  className="w-20 h-20 object-cover rounded-md"
                />
                <div>
                  <h3 className="font-semibold">{selectedProduct.productName}</h3>
                  <p className="text-sm text-muted-foreground">
                    Order #{selectedProduct.orderId}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Your Rating *
                </label>
                {renderStars(rating, true)}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Your Review *
                </label>
                <Textarea
                  placeholder="Share your experience with this product (minimum 10 characters)..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={5}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {reviewText.length} characters
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Add Photos (Optional)
                </label>
                <Button variant="outline" className="w-full">
                  <Camera className="h-4 w-4 mr-2" />
                  Upload Photos
                </Button>
                <p className="text-xs text-muted-foreground mt-1">
                  You can upload up to 5 photos
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedProduct(null)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitReview}>
              Submit Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
