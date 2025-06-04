
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/contexts/CartContext';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, ShoppingCart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Cart = () => {
  const { items, updateQuantity, removeFromCart, getTotalPrice, getTotalItems } = useCart();
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const navigate = useNavigate();

  const formatPrice = (price: number, id: number) => {
    if (id === 4) {
      return `$${(price / 1000)}K`;
    }
    return `$${price.toFixed(2)}`;
  };

  const subtotal = getTotalPrice();
  const shipping = subtotal > 100 ? 0 : 9.99;
  const discount = subtotal * (promoDiscount / 100);
  const total = subtotal + shipping - discount;

  const applyPromoCode = () => {
    if (promoCode.toLowerCase() === 'save10') {
      setPromoDiscount(10);
    } else if (promoCode.toLowerCase() === 'welcome') {
      setPromoDiscount(15);
    } else {
      setPromoDiscount(0);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-old-money-cream pt-20">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center max-w-md mx-auto">
            <ShoppingCart className="w-24 h-24 text-old-money-muted mx-auto mb-6" />
            <h1 className="text-3xl luxury-heading text-old-money-primary mb-4">
              Your Cart is Empty
            </h1>
            <p className="text-old-money-secondary body-text mb-8 leading-relaxed">
              Discover our curated collections and add items to your cart to get started.
            </p>
            <Button 
              onClick={() => navigate('/')}
              className="bg-old-money-charcoal hover:bg-gray-800 text-white px-8 py-3 text-lg font-medium tracking-wide"
            >
              Continue Shopping
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-old-money-cream pt-20">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link 
            to="/" 
            className="inline-flex items-center text-old-money-secondary hover:text-old-money-primary transition-colors body-text"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Continue Shopping
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl luxury-heading text-old-money-primary">
                    Shopping Cart
                  </h1>
                  <span className="text-old-money-secondary body-text">
                    {getTotalItems()} {getTotalItems() === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <div className="space-y-6">
                  {items.map((item, index) => (
                    <div key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}>
                      <div className="flex gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-24 h-24 object-cover rounded-lg"
                        />
                        
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="luxury-heading text-lg text-old-money-primary mb-1">
                                {item.name}
                              </h3>
                              <p className="text-old-money-secondary text-sm body-text">
                                {item.category}
                              </p>
                              {item.selectedSize && (
                                <p className="text-old-money-muted text-sm body-text">
                                  Size: {item.selectedSize}
                                </p>
                              )}
                              {item.selectedColor && (
                                <p className="text-old-money-muted text-sm body-text">
                                  Color: {item.selectedColor}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-old-money-muted hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-8 h-8 rounded-full border border-old-money-secondary flex items-center justify-center hover:bg-old-money-stone transition-colors"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-12 text-center body-text font-medium">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-8 h-8 rounded-full border border-old-money-secondary flex items-center justify-center hover:bg-old-money-stone transition-colors"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                            
                            <div className="text-right">
                              <p className="luxury-heading text-lg text-old-money-primary">
                                {formatPrice(item.price * item.quantity, item.id)}
                              </p>
                              {item.quantity > 1 && (
                                <p className="text-old-money-muted text-sm body-text">
                                  {formatPrice(item.price, item.id)} each
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {index < items.length - 1 && (
                        <Separator className="mt-6" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg border-0 sticky top-24">
              <CardContent className="p-6">
                <h2 className="text-xl luxury-heading text-old-money-primary mb-6">
                  Order Summary
                </h2>

                {/* Promo Code */}
                <div className="mb-6">
                  <label className="block text-old-money-secondary text-sm mb-2 body-text">
                    Promo Code
                  </label>
                  <div className="flex gap-2">
                    <Input
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Enter code"
                      className="flex-1"
                    />
                    <Button
                      onClick={applyPromoCode}
                      variant="outline"
                      className="px-4"
                    >
                      Apply
                    </Button>
                  </div>
                  {promoDiscount > 0 && (
                    <p className="text-green-600 text-sm mt-2 body-text">
                      {promoDiscount}% discount applied!
                    </p>
                  )}
                </div>

                <Separator className="mb-4" />

                {/* Price Breakdown */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between body-text">
                    <span className="text-old-money-secondary">
                      Subtotal ({getTotalItems()} items)
                    </span>
                    <span className="text-old-money-primary font-medium">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between body-text">
                    <span className="text-old-money-secondary">Shipping</span>
                    <span className="text-old-money-primary font-medium">
                      {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                    </span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between body-text">
                      <span className="text-old-money-secondary">Discount</span>
                      <span className="text-green-600 font-medium">
                        -${discount.toFixed(2)}
                      </span>
                    </div>
                  )}

                  {shipping > 0 && (
                    <p className="text-old-money-muted text-sm body-text">
                      Free shipping on orders over $100
                    </p>
                  )}
                </div>

                <Separator className="mb-4" />

                <div className="flex justify-between mb-6">
                  <span className="luxury-heading text-lg text-old-money-primary">
                    Total
                  </span>
                  <span className="luxury-heading text-lg text-old-money-primary">
                    ${total.toFixed(2)}
                  </span>
                </div>

                <div className="space-y-3">
                  <Button 
                    className="w-full bg-old-money-charcoal hover:bg-gray-800 text-white py-3 text-lg font-medium tracking-wide"
                    onClick={() => navigate('/checkout')}
                  >
                    <ShoppingBag className="w-5 h-5 mr-2" />
                    Proceed to Checkout
                  </Button>
                  
                  <Button 
                    variant="outline"
                    className="w-full border-old-money-charcoal text-old-money-charcoal hover:bg-old-money-stone"
                    onClick={() => navigate('/')}
                  >
                    Continue Shopping
                  </Button>
                </div>

                <div className="mt-6 text-center">
                  <p className="text-old-money-muted text-sm body-text leading-relaxed">
                    Secure checkout powered by industry-leading encryption
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
