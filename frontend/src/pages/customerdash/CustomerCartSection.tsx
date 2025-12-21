import { useCart } from "@/contexts/CartContext"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Heart, ShoppingCart } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

export default function CustomerCartSection() {
  const { items, updateQuantity, removeFromCart, getTotalPrice, getTotalItems } = useCart()
  const [promoCode, setPromoCode] = useState("")
  const [promoDiscount, setPromoDiscount] = useState(0)
  const navigate = useNavigate()

  const formatPrice = (price: number, id: number) => {
    if (id === 4) {
      return `$${(price / 1000)}K`
    }
    return `$${price.toFixed(2)}`
  }

  const subtotal = getTotalPrice()
  const shipping = subtotal > 100 ? 0 : 9.99
  const discount = subtotal * (promoDiscount / 100)
  const total = subtotal + shipping - discount

  const applyPromoCode = () => {
    if (promoCode.toLowerCase() === "save10") {
      setPromoDiscount(10)
      toast.success("10% discount applied!")
    } else if (promoCode.toLowerCase() === "welcome") {
      setPromoDiscount(15)
      toast.success("15% discount applied!")
    } else {
      setPromoDiscount(0)
      toast.error("Invalid promo code")
    }
  }

  const moveToWishlist = (itemId: number) => {
    // TODO: Add to wishlist functionality
    removeFromCart(itemId)
    toast.success("Item moved to wishlist")
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 animate-fade-scale">
        <ShoppingCart className="w-24 h-24 text-muted-foreground mb-6 opacity-50" />
        <h2 className="text-2xl luxury-heading text-foreground mb-2">Your Cart is Empty</h2>
        <p className="text-muted-foreground body-text mb-6 text-center max-w-md">
          Looks like you haven't added anything to your cart yet. Start shopping and add your favorite items!
        </p>
        <Button
          onClick={() => navigate("/productshowcase")}
          className="bg-primary hover:bg-primary/90"
          size="lg"
        >
          Start Shopping
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-scale">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Shopping Cart</h2>
        <p className="text-muted-foreground">
          {getTotalItems()} {getTotalItems() === 1 ? "item" : "items"} in your cart
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <Card key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}>
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-lg"
                  />

                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-lg mb-1">{item.name}</h3>
                        <p className="text-sm text-muted-foreground">{item.category}</p>
                        {item.selectedSize && (
                          <p className="text-sm text-muted-foreground">Size: {item.selectedSize}</p>
                        )}
                        {item.selectedColor && (
                          <p className="text-sm text-muted-foreground">Color: {item.selectedColor}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-lg">
                          {formatPrice(item.price * item.quantity, item.id)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-sm text-muted-foreground">
                            {formatPrice(item.price, item.id)} each
                          </p>
                        )}
                      </div>
                    </div>

                    <Separator className="my-3" />

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-12 text-center font-medium">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveToWishlist(item.id)}
                          className="text-muted-foreground hover:text-primary"
                        >
                          <Heart className="h-4 w-4 mr-1" />
                          Save for Later
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFromCart(item.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Promo Code */}
              <div>
                <label className="block text-sm font-medium mb-2">Promo Code</label>
                <div className="flex gap-2">
                  <Input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter code"
                  />
                  <Button onClick={applyPromoCode} variant="outline">
                    Apply
                  </Button>
                </div>
                {promoDiscount > 0 && (
                  <p className="text-sm text-green-600 mt-2">
                    {promoDiscount}% discount applied!
                  </p>
                )}
              </div>

              <Separator />

              {/* Price Breakdown */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Subtotal ({getTotalItems()} items)
                  </span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">
                    {shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Discount</span>
                    <span className="text-green-600 font-medium">
                      -${discount.toFixed(2)}
                    </span>
                  </div>
                )}

                {shipping > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Free shipping on orders over $100
                  </p>
                )}
              </div>

              <Separator />

              <div className="flex justify-between">
                <span className="font-semibold text-lg">Total</span>
                <span className="font-semibold text-lg">${total.toFixed(2)}</span>
              </div>

              <div className="space-y-2 pt-2">
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => navigate("/checkout")}
                >
                  <ShoppingBag className="mr-2 h-5 w-5" />
                  Proceed to Checkout
                </Button>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate("/productshowcase")}
                >
                  Continue Shopping
                </Button>
              </div>

              <p className="text-xs text-center text-muted-foreground pt-2">
                🔒 Secure checkout with industry-leading encryption
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
