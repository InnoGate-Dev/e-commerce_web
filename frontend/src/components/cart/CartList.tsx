import { useState, useEffect } from "react";
import { cartApi, CartItem } from "@/lib/cartApi";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Trash2, Minus, Plus, ShoppingBag } from "lucide-react";
import LazyImage from "@/components/ui/LazyImage";
import { Link } from "react-router-dom";
import { triggerCartUpdate } from "@/lib/cartEvents";

export function CartList() {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPrice, setTotalPrice] = useState(0);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const data = await cartApi.getCart();
      console.log(data);
      setItems(data.items || []);
      setTotalPrice(data.total_price || 0);
    } catch (error) {
      console.error("Failed to fetch cart:", error);
      toast.error("Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleQuantityChange = async (cartItemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      await cartApi.updateCartItem(cartItemId, newQuantity);
      fetchCart(); // Refresh cart to get updated totals
      triggerCartUpdate();
    } catch (error) {
      console.error("Failed to update quantity:", error);
      toast.error("Failed to update quantity");
    }
  };

  const removeFromCart = async (cartItemId: string) => {
    try {
      await cartApi.removeFromCart(cartItemId);
      setItems(items.filter(item => item.id !== cartItemId));
      // Re-calculate total locally or refetch
      fetchCart();
      triggerCartUpdate();
      toast.success("Item removed from cart");
    } catch (error) {
      console.error("Failed to remove item:", error);
      toast.error("Failed to remove item");
    }
  };

  const ClearCart = async () => {
    try {
      await cartApi.clearCart();
      setItems([]);
      setTotalPrice(0);
      triggerCartUpdate();
      toast.success("Cart cleared");
    } catch (error) {
      console.error("Failed to clear cart:", error);
      toast.error("Failed to clear cart");
    }
  };

  const getTotalPrice = () => totalPrice;

  if (loading) {
     return (
        <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
     );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="bg-gray-100 rounded-full p-6 mb-4">
          <ShoppingBag className="w-12 h-12 text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-8 max-w-md">
          Looks like you haven't added anything to your cart yet. Explore our products and start shopping!
        </p>
        <Link to="/productshowcase">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
            Start Shopping
            </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 font-['Poppins',sans-serif]">Shopping Cart</h1>
      
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center mb-4">
             <span className="text-gray-600">{items.length} Items</span>
             <Button variant="ghost" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={ClearCart}>
                 Clear Cart
             </Button>
          </div>

          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  {/* Product Image */}
                  <div className="w-24 h-24 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden">
                    <LazyImage
                      src={item.product_image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop'}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">{item.product_name}</h3>
                        <p className="text-sm text-gray-500">Product Code: {item.product_id.substring(0, 8)}</p>
                      </div>
                      <p className="font-bold text-lg text-gray-900">LKR {(item.retail_price! * item.quantity).toFixed(2)}</p>
                    </div>

                    <div className="flex justify-between items-center mt-4">
                      {/* Quantity Controls */}
                      <div className="flex items-center border border-gray-200 rounded-md">
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          className="p-2 text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <div className="w-8 text-center text-sm font-medium">{item.quantity}</div>
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          className="p-2 text-gray-500 hover:bg-gray-50"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50 transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="border-gray-100 shadow-lg sticky top-24">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-4 font-['Poppins',sans-serif]">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>LKR {getTotalPrice().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax</span>
                  <span>Calculated at checkout</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-lg font-bold text-gray-900">
                  <span>Total</span>
                  <span>LKR {getTotalPrice().toFixed(2)}</span>
                </div>
              </div>

              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 text-lg font-semibold shadow-md">
                Proceed to Checkout
              </Button>
              
              <div className="mt-4 text-center">
                 <Link to="/productshowcase" className="text-sm text-primary hover:underline">
                    or Continue Shopping
                 </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
