import React, { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { Star, Heart, Plus, Minus, ShoppingCart, Clock, MapPin, Shield, Send, ThumbsUp, CreditCard, User, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';

const ProductDetail = () => {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [comments, setComments] = useState([
    {
      id: 1,
      user: 'Sarah Johnson',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=50&h=50&fit=crop&crop=face',
      rating: 5,
      comment: 'Absolutely exceptional quality! The craftsmanship is remarkable and exactly what I expected from this premium brand.',
      date: '2 days ago',
      helpful: 12
    },
    {
      id: 2,
      user: 'Michael Chen',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face',
      rating: 4,
      comment: 'Great product with excellent attention to detail. The delivery was prompt and packaging was luxurious. Minor note on sizing.',
      date: '5 days ago',
      helpful: 8
    },
    {
      id: 3,
      user: 'Emma Wilson',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face',
      rating: 5,
      comment: 'Outstanding quality and timeless design. This piece will definitely be treasured for years to come. Highly recommend!',
      date: '1 week ago',
      helpful: 15
    }
  ]);
  const { toast } = useToast();

  const checkoutForm = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      zipCode: '',
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      nameOnCard: ''
    }
  });

  // Mock product data based on category
  const getProductData = () => {
    const productId = parseInt(id || '1');
    
    // Validate product ID
    if (isNaN(productId) || productId < 1 || productId > 4) {
      return null;
    }
    
    if (productId === 1) {
      return {
        id: 1,
        name: "Organic Heirloom Avocados",
        category: "Organic Produce",
        price: 4.99,
        originalPrice: 6.99,
        rating: 4.8,
        reviews: 342,
        description: "Handpicked organic avocados from certified sustainable farms. Rich, creamy texture with exceptional flavor profile. Perfect for gourmet preparations and healthy dining.",
        features: ["Certified Organic", "Sustainably Farmed", "Hand-Selected", "Peak Ripeness"],
        allergens: [],
        prepTime: "Ready to eat",
        images: [
          "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=600&h=600&fit=crop",
          "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&h=600&fit=crop",
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=600&fit=crop"
        ],
        nutritionFacts: {
          calories: "234",
          protein: "3g",
          carbs: "12g",
          fat: "21g"
        },
        type: 'grocery'
      };
    } else if (productId === 2) {
      return {
        id: 2,
        name: "Heritage Tomatoes",
        category: "Artisan Produce",
        price: 5.99,
        rating: 4.7,
        reviews: 156,
        description: "Premium heritage tomatoes cultivated using traditional methods. Exceptional flavor with complex notes. Sourced directly from artisan farms.",
        features: ["Heritage Variety", "Farm Direct", "Vine Ripened", "Artisan Quality"],
        allergens: [],
        prepTime: "Ready to eat",
        images: [
          "https://images.unsplash.com/photo-1546470427-e650e3a26abe?w=600&h=600&fit=crop",
          "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&h=600&fit=crop",
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=600&fit=crop"
        ],
        nutritionFacts: {
          calories: "18",
          protein: "1g",
          carbs: "4g",
          fat: "0.2g"
        },
        type: 'grocery'
      };
    } else if (productId === 3) {
      return {
        id: 3,
        name: "Heritage Diamond Ring",
        category: "Fine Jewelry",
        price: 2899,
        rating: 5.0,
        reviews: 28,
        description: "Exquisite handcrafted diamond ring featuring a brilliant-cut center stone set in 18k gold. Timeless design with exceptional craftsmanship from renowned artisans.",
        features: ["18k Gold", "Brilliant Cut Diamond", "Handcrafted", "Certificate of Authenticity"],
        allergens: [],
        prepTime: "2-3 business days",
        images: [
          "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&h=600&fit=crop",
          "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&h=600&fit=crop",
          "https://images.unsplash.com/photo-1544376664-80b17f09d399?w=600&h=600&fit=crop"
        ],
        specifications: {
          material: "18k Gold",
          stone: "Diamond",
          carats: "1.2ct",
          clarity: "VS1"
        },
        type: 'jewelry'
      };
    } else if (productId === 4) {
      return {
        id: 4,
        name: "Minimalist Pod",
        category: "Modern Dwellings",
        price: 89000,
        rating: 4.9,
        reviews: 12,
        description: "Contemporary living solution featuring sustainable design, premium materials, and cutting-edge functionality. Perfect for modern minimalist lifestyle.",
        features: ["Sustainable Materials", "Smart Home Integration", "Energy Efficient", "Minimal Footprint"],
        allergens: [],
        prepTime: "6-8 weeks delivery",
        images: [
          "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600&h=600&fit=crop",
          "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&h=600&fit=crop",
          "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600&h=600&fit=crop"
        ],
        specifications: {
          size: "400 sq ft",
          bedrooms: "1",
          bathrooms: "1",
          style: "Minimalist"
        },
        type: 'house'
      };
    }
    
    return null;
  };

  const product = getProductData();

  // If product is not found, redirect to 404
  if (!product) {
    return <Navigate to="/404" replace />;
  }

  const getThemeClasses = (type) => {
    switch(type) {
      case 'grocery':
        return {
          bg: 'bg-food-light-green',
          text: 'text-food-green',
          button: 'btn-food'
        };
      case 'jewelry':
        return {
          bg: 'bg-jewelry-light-gold',
          text: 'text-jewelry-gold',
          button: 'btn-jewelry'
        };
      case 'house':
        return {
          bg: 'bg-house-light-silver',
          text: 'text-house-black',
          button: 'btn-house'
        };
      default:
        return {
          bg: 'bg-white',
          text: 'text-old-money-primary',
          button: 'bg-old-money-primary hover:bg-old-money-charcoal'
        };
    }
  };

  const theme = getThemeClasses(product.type);

  const handleRatingClick = (rating: number) => {
    setNewRating(rating);
  };

  const handleSubmitReview = () => {
    if (newRating === 0 || newComment.trim() === '') {
      toast({
        title: "Please provide both rating and comment",
        description: "Both rating and comment are required to submit a review.",
        variant: "destructive"
      });
      return;
    }

    const newReview = {
      id: comments.length + 1,
      user: 'You',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face',
      rating: newRating,
      comment: newComment,
      date: 'Just now',
      helpful: 0
    };

    setComments([newReview, ...comments]);
    setNewRating(0);
    setNewComment('');

    toast({
      title: "Review submitted successfully!",
      description: "Thank you for your feedback."
    });
  };

  const handleHelpful = (commentId: number) => {
    setComments(comments.map(comment => 
      comment.id === commentId 
        ? { ...comment, helpful: comment.helpful + 1 }
        : comment
    ));
    
    toast({
      title: "Thanks for your feedback!",
      description: "Your vote has been recorded."
    });
  };

  const formatPrice = (price: number, type: string) => {
    if (type === 'house') {
      return `$${(price / 1000)}K`;
    }
    return `$${price}`;
  };

  const handleBuyNow = () => {
    setShowCheckout(true);
  };

  const handleCheckoutSubmit = (data: any) => {
    // This is where payment processing would happen
    console.log('Checkout data:', data);
    toast({
      title: "Order Processing",
      description: "Your order is being processed. You will be redirected to payment."
    });
    
    // Simulate redirect to payment processor
    setTimeout(() => {
      toast({
        title: "Payment Required",
        description: "Redirecting to secure payment gateway..."
      });
    }, 2000);
  };

  const totalPrice = product.price * quantity;

  return (
    <div className="min-h-screen bg-old-money-stone">
      {/* Breadcrumb */}
      <div className="container mx-auto px-4 py-6">
        <nav className="text-sm text-old-money-secondary body-text">
          <Link to="/" className="hover:text-old-money-primary transition-colors">Home</Link>
          <span className="mx-2">/</span>
          <Link to={`/${product.type === 'grocery' ? 'groceries' : product.type === 'jewelry' ? 'fashion' : 'properties'}`} className="hover:text-old-money-primary transition-colors">
            {product.category}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-old-money-primary">{product.name}</span>
        </nav>
      </div>

      <div className="container mx-auto px-4 pb-12">
        {!showCheckout ? (
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Product Images */}
            <div className="animate-fade-scale">
              <div className="relative mb-6">
                <img 
                  src={product.images[selectedImage]}
                  alt={product.name}
                  className="w-full h-96 object-cover rounded-lg shadow-lg"
                />
                <button
                  onClick={() => setIsFavorite(!isFavorite)}
                  className={`absolute top-6 right-6 p-3 rounded-full ${
                    isFavorite ? 'bg-old-money-primary text-white' : 'bg-white text-old-money-secondary'
                  } shadow-lg transition-all duration-300 hover:scale-110`}
                >
                  <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>
              <div className="flex gap-4">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-all duration-300 ${
                      selectedImage === index ? 'border-old-money-primary' : 'border-gray-200'
                    }`}
                  >
                    <img src={image} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Product Info */}
            <div className="animate-slide-up">
              <div className="bg-white rounded-lg shadow-lg p-8">
                <div className="mb-6">
                  <h1 className="text-4xl luxury-heading text-old-money-primary mb-3">{product.name}</h1>
                  <p className="text-old-money-secondary body-text font-medium text-lg">{product.category}</p>
                </div>

                <div className="flex items-center gap-6 mb-8">
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                    <span className="font-semibold text-old-money-primary">{product.rating}</span>
                    <span className="text-old-money-secondary">({product.reviews} reviews)</span>
                  </div>
                  <div className="flex items-center gap-2 text-old-money-secondary">
                    <Clock className="w-4 h-4" />
                    <span>{product.prepTime}</span>
                  </div>
                </div>

                <div className="mb-8">
                  <div className="flex items-center gap-4">
                    <span className="text-4xl font-bold luxury-heading text-old-money-primary">
                      {formatPrice(product.price, product.type)}
                    </span>
                    {product.originalPrice && (
                      <span className="text-xl text-old-money-muted line-through body-text">
                        ${product.originalPrice}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-old-money-secondary mb-8 leading-relaxed body-text text-lg">{product.description}</p>

                {/* Quantity Selector (only for non-house items) */}
                {product.type !== 'house' && (
                  <div className="flex items-center gap-6 mb-8">
                    <span className="font-medium body-text text-old-money-primary">Quantity:</span>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-12 h-12 rounded-full border border-old-money-secondary flex items-center justify-center hover:bg-old-money-stone transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-12 text-center font-semibold text-old-money-primary">{quantity}</span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-12 h-12 rounded-full border border-old-money-secondary flex items-center justify-center hover:bg-old-money-stone transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-4">
                  <Button 
                    onClick={handleBuyNow}
                    className={`w-full ${theme.button} text-white py-4 rounded-lg text-lg font-semibold transition-all duration-300 hover:transform hover:scale-105`}
                  >
                    <CreditCard className="w-5 h-5 mr-2" />
                    {product.type === 'house' ? 'Buy Now' : `Buy Now - ${formatPrice(totalPrice, product.type)}`}
                  </Button>
                  
                  <Button variant="outline" className="w-full py-4 rounded-lg text-lg font-semibold border-2 border-old-money-primary text-old-money-primary hover:bg-old-money-primary hover:text-white transition-all duration-300">
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    Add to Cart
                  </Button>
                </div>

                {/* Product Details */}
                <div className="space-y-6 mt-8">
                  {/* ... keep existing code (product details sections) */}
                  <div>
                    <h3 className="font-semibold text-old-money-primary mb-3 body-text">
                      {product.type === 'jewelry' ? 'Specifications' : product.type === 'house' ? 'Property Details' : 'Features'}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {product.features?.map((feature, index) => (
                        <span key={index} className="bg-old-money-stone text-old-money-primary px-3 py-1.5 rounded-full text-sm body-text">
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>

                  {product.nutritionFacts && (
                    <div>
                      <h3 className="font-semibold text-old-money-primary mb-3 body-text">Nutrition Facts</h3>
                      <div className="grid grid-cols-2 gap-4 text-sm body-text">
                        <div className="flex justify-between">
                          <span>Calories:</span>
                          <span>{product.nutritionFacts.calories}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Protein:</span>
                          <span>{product.nutritionFacts.protein}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Carbs:</span>
                          <span>{product.nutritionFacts.carbs}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Fat:</span>
                          <span>{product.nutritionFacts.fat}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {product.specifications && (
                    <div>
                      <h3 className="font-semibold text-old-money-primary mb-3 body-text">Specifications</h3>
                      <div className="space-y-2 text-sm body-text">
                        {Object.entries(product.specifications).map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="capitalize">{key}:</span>
                            <span>{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-6 pt-4">
                    <div className="flex items-center gap-2 text-green-600 text-sm body-text">
                      <Shield className="w-4 h-4" />
                      <span>Authenticity Guaranteed</span>
                    </div>
                    <div className="flex items-center gap-2 text-old-money-secondary text-sm body-text">
                      <MapPin className="w-4 h-4" />
                      <span>Premium Quality</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl luxury-heading text-old-money-primary">Checkout</h2>
                <Button 
                  variant="outline" 
                  onClick={() => setShowCheckout(false)}
                  className="text-old-money-secondary hover:text-old-money-primary"
                >
                  ← Back to Product
                </Button>
              </div>

              <div className="grid lg:grid-cols-2 gap-12">
                {/* Order Summary */}
                <div className="bg-old-money-stone rounded-lg p-6">
                  <h3 className="text-xl luxury-heading text-old-money-primary mb-6">Order Summary</h3>
                  
                  <div className="flex items-center gap-4 mb-6">
                    <img 
                      src={product.images[0]} 
                      alt={product.name}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h4 className="font-semibold text-old-money-primary body-text">{product.name}</h4>
                      <p className="text-old-money-secondary body-text text-sm">{product.category}</p>
                      {product.type !== 'house' && (
                        <p className="text-old-money-secondary body-text text-sm">Quantity: {quantity}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-old-money-primary luxury-heading text-lg">
                        {formatPrice(totalPrice, product.type)}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-gray-300 pt-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="body-text text-old-money-secondary">Subtotal:</span>
                      <span className="body-text text-old-money-primary">{formatPrice(totalPrice, product.type)}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="body-text text-old-money-secondary">Shipping:</span>
                      <span className="body-text text-old-money-primary">Free</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="body-text text-old-money-secondary">Tax:</span>
                      <span className="body-text text-old-money-primary">${(totalPrice * 0.08).toFixed(2)}</span>
                    </div>
                    <div className="border-t border-gray-300 pt-2 mt-4">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold luxury-heading text-old-money-primary text-lg">Total:</span>
                        <span className="font-semibold luxury-heading text-old-money-primary text-lg">
                          ${(totalPrice + totalPrice * 0.08).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Checkout Form */}
                <Form {...checkoutForm}>
                  <form onSubmit={checkoutForm.handleSubmit(handleCheckoutSubmit)} className="space-y-6">
                    <div>
                      <h3 className="text-xl luxury-heading text-old-money-primary mb-4">Billing Information</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={checkoutForm.control}
                          name="firstName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>First Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={checkoutForm.control}
                          name="lastName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Last Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Doe" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 gap-4 mt-4">
                        <FormField
                          control={checkoutForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input placeholder="john@example.com" type="email" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={checkoutForm.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone</FormLabel>
                              <FormControl>
                                <Input placeholder="+1 (555) 123-4567" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl luxury-heading text-old-money-primary mb-4">Shipping Address</h3>
                      <div className="space-y-4">
                        <FormField
                          control={checkoutForm.control}
                          name="address"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Address</FormLabel>
                              <FormControl>
                                <Input placeholder="123 Main Street" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={checkoutForm.control}
                            name="city"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>City</FormLabel>
                                <FormControl>
                                  <Input placeholder="New York" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={checkoutForm.control}
                            name="zipCode"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>ZIP Code</FormLabel>
                                <FormControl>
                                  <Input placeholder="10001" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl luxury-heading text-old-money-primary mb-4">Payment Information</h3>
                      <div className="space-y-4">
                        <FormField
                          control={checkoutForm.control}
                          name="nameOnCard"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Name on Card</FormLabel>
                              <FormControl>
                                <Input placeholder="John Doe" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={checkoutForm.control}
                          name="cardNumber"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Card Number</FormLabel>
                              <FormControl>
                                <Input placeholder="1234 5678 9012 3456" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={checkoutForm.control}
                            name="expiryDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Expiry Date</FormLabel>
                                <FormControl>
                                  <Input placeholder="MM/YY" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={checkoutForm.control}
                            name="cvv"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>CVV</FormLabel>
                                <FormControl>
                                  <Input placeholder="123" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </div>

                    <Button 
                      type="submit" 
                      className={`w-full ${theme.button} text-white py-4 rounded-lg text-lg font-semibold transition-all duration-300 hover:transform hover:scale-105`}
                    >
                      <CreditCard className="w-5 h-5 mr-2" />
                      Complete Purchase
                    </Button>
                  </form>
                </Form>
              </div>
            </div>
          </div>
        )}

        {/* Reviews Section - only show when not in checkout */}
        {!showCheckout && (
          <div className="mt-20">
            {/* ... keep existing code (reviews and comments section) */}
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h2 className="text-3xl luxury-heading text-old-money-primary mb-8">Customer Reviews & Ratings</h2>
              
              {/* Rating Summary */}
              <div className="flex items-center gap-12 mb-10 pb-8 border-b border-old-money-stone">
                <div className="text-center">
                  <div className="text-5xl font-bold luxury-heading text-old-money-primary mb-2">{product.rating}</div>
                  <div className="flex items-center justify-center gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-6 h-6 ${
                          star <= product.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-sm text-old-money-secondary body-text">{product.reviews} reviews</div>
                </div>
                <div className="flex-1">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <div key={rating} className="flex items-center gap-4 mb-3">
                      <span className="text-sm w-8 body-text">{rating}★</span>
                      <div className="flex-1 bg-old-money-stone rounded-full h-2">
                        <div
                          className="bg-amber-500 h-2 rounded-full"
                          style={{ width: `${rating === 5 ? 70 : rating === 4 ? 20 : 10}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-old-money-secondary w-8 body-text">{rating === 5 ? 240 : rating === 4 ? 68 : 34}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Review Form */}
              <div className="mb-10 p-8 bg-old-money-stone rounded-lg">
                <h3 className="text-xl luxury-heading text-old-money-primary mb-6">Write a Review</h3>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-old-money-primary mb-3 body-text">Your Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleRatingClick(star)}
                        className="transition-colors"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            star <= newRating ? 'text-amber-500 fill-amber-500' : 'text-gray-300 hover:text-amber-500'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-old-money-primary mb-3 body-text">Your Review</label>
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Share your experience with this product..."
                    className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-old-money-primary focus:border-old-money-primary resize-none body-text"
                    rows={4}
                  />
                </div>

                <Button onClick={handleSubmitReview} className="bg-old-money-primary hover:bg-old-money-charcoal text-white">
                  <Send className="w-4 h-4 mr-2" />
                  Submit Review
                </Button>
              </div>

              {/* Comments List */}
              <div className="space-y-8">
                <h3 className="text-xl luxury-heading text-old-money-primary">All Reviews ({comments.length})</h3>
                
                {comments.map((comment) => (
                  <Card key={comment.id} className="border-l-4 border-l-old-money-primary">
                    <CardContent className="p-8">
                      <div className="flex items-start gap-6">
                        <img
                          src={comment.avatar}
                          alt={comment.user}
                          className="w-14 h-14 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h4 className="font-semibold text-old-money-primary body-text text-lg">{comment.user}</h4>
                              <div className="flex items-center gap-3">
                                <div className="flex gap-1">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`w-4 h-4 ${
                                        star <= comment.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-sm text-old-money-secondary body-text">{comment.date}</span>
                              </div>
                            </div>
                          </div>
                          <p className="text-old-money-secondary mb-4 body-text leading-relaxed text-lg">{comment.comment}</p>
                          <div className="flex items-center gap-6">
                            <button
                              onClick={() => handleHelpful(comment.id)}
                              className="flex items-center gap-2 text-sm text-old-money-secondary hover:text-old-money-primary transition-colors body-text"
                            >
                              <ThumbsUp className="w-4 h-4" />
                              <span>Helpful ({comment.helpful})</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
