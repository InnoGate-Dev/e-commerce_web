import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Heart, ShoppingCart, Trash2, Share2, ExternalLink } from "lucide-react"
import { useCart } from "@/contexts/CartContext"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"

export default function WishlistSection() {
  const { addToCart } = useCart()
  const navigate = useNavigate()

  // Mock wishlist data
  const [wishlistItems, setWishlistItems] = useState([
    {
      id: 1,
      name: "Premium Wireless Headphones",
      price: 199.99,
      originalPrice: 249.99,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
      category: "Electronics",
      inStock: true,
      discount: 20,
      addedDate: "2024-11-15",
    },
    {
      id: 2,
      name: "Designer Leather Handbag",
      price: 299.99,
      originalPrice: 399.99,
      image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&h=400&fit=crop",
      category: "Fashion",
      inStock: true,
      discount: 25,
      addedDate: "2024-11-20",
    },
    {
      id: 3,
      name: "Smart Fitness Watch",
      price: 149.99,
      originalPrice: 199.99,
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
      category: "Electronics",
      inStock: false,
      discount: 25,
      addedDate: "2024-11-22",
    },
    {
      id: 4,
      name: "Minimalist Desk Lamp",
      price: 79.99,
      originalPrice: 99.99,
      image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop",
      category: "Home",
      inStock: true,
      discount: 20,
      addedDate: "2024-11-25",
    },
    {
      id: 5,
      name: "Organic Coffee Beans",
      price: 24.99,
      originalPrice: 29.99,
      image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=400&fit=crop",
      category: "Groceries",
      inStock: true,
      discount: 17,
      addedDate: "2024-11-28",
    },
    {
      id: 6,
      name: "Yoga Mat Pro",
      price: 49.99,
      originalPrice: 69.99,
      image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop",
      category: "Sports",
      inStock: true,
      discount: 29,
      addedDate: "2024-12-01",
    },
  ])

  const removeFromWishlist = (id: number) => {
    setWishlistItems(wishlistItems.filter(item => item.id !== id))
    toast.success("Item removed from wishlist")
  }

  const handleAddToCart = (item: any) => {
    if (!item.inStock) {
      toast.error("This item is currently out of stock")
      return
    }

    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      category: item.category,
    })
    toast.success("Added to cart!")
  }

  const shareWishlist = () => {
    toast.success("Wishlist link copied to clipboard!")
  }

  return (
    <div className="space-y-6 animate-fade-scale">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">My Wishlist</h2>
          <p className="text-muted-foreground">
            {wishlistItems.length} {wishlistItems.length === 1 ? "item" : "items"} saved
          </p>
        </div>
        <Button variant="outline" onClick={shareWishlist}>
          <Share2 className="h-4 w-4 mr-2" />
          Share Wishlist
        </Button>
      </div>

      {wishlistItems.length === 0 ? (
        <Card>
          <CardContent className="text-center py-16">
            <Heart className="h-16 w-16 mx-auto mb-4 opacity-50 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">Your wishlist is empty</h3>
            <p className="text-muted-foreground mb-6">
              Save items you love to your wishlist and check back later
            </p>
            <Button onClick={() => navigate("/productshowcase")}>
              Start Shopping
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {wishlistItems.map((item) => (
            <Card key={item.id} className="group hover:shadow-lg transition-all duration-300">
              <CardContent className="p-0">
                <div className="relative overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  {item.discount > 0 && (
                    <Badge className="absolute top-3 left-3 bg-red-500">
                      {item.discount}% OFF
                    </Badge>
                  )}
                  {!item.inStock && (
                    <Badge className="absolute top-3 right-3 bg-gray-500">
                      Out of Stock
                    </Badge>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-3 right-3 bg-white/90 hover:bg-white"
                    onClick={() => removeFromWishlist(item.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>

                <div className="p-4">
                  <div className="mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {item.category}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                    {item.name}
                  </h3>
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-2xl font-bold">${item.price.toFixed(2)}</span>
                    {item.originalPrice > item.price && (
                      <span className="text-sm text-muted-foreground line-through">
                        ${item.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mb-4">
                    Added on {new Date(item.addedDate).toLocaleDateString()}
                  </p>

                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      size="sm"
                      onClick={() => handleAddToCart(item)}
                      disabled={!item.inStock}
                    >
                      <ShoppingCart className="h-4 w-4 mr-1" />
                      {item.inStock ? "Add to Cart" : "Out of Stock"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/product/${item.id}`)}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Price Drop Alert Banner */}
      {wishlistItems.length > 0 && (
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Heart className="h-8 w-8 text-blue-600" />
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Get Price Drop Alerts</h3>
                <p className="text-sm text-muted-foreground">
                  We'll notify you when items in your wishlist go on sale
                </p>
              </div>
              <Button>Enable Notifications</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
