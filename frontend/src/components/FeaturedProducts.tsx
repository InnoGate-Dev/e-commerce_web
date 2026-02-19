import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Clock, Plus, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cartApi } from '@/lib/cartApi';
import { toast } from 'sonner';
import { triggerCartUpdate } from '@/lib/cartEvents';

const FeaturedProducts = () => {
  const products = [
    {
      id: 1,
      name: 'Organic Heirloom Avocados',
      description: 'Handpicked organic avocados from certified sustainable farms',
      price: 4.99,
      originalPrice: 6.99,
      rating: 4.8,
      reviews: 256,
      prepTime: 'Ready to eat',
      image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&h=300&fit=crop&crop=center',
      category: 'Organic Produce',
      badge: 'Certified Organic',
      badgeColor: 'bg-food-green'
    },
    {
      id: 2,
      name: 'Heritage Tomatoes',
      description: 'Premium heritage tomatoes cultivated using traditional methods',
      price: 5.99,
      rating: 4.7,
      reviews: 189,
      prepTime: 'Farm fresh',
      image: 'https://images.unsplash.com/photo-1546470427-e650e3a26abe?w=400&h=300&fit=crop&crop=center',
      category: 'Artisan Produce',
      badge: 'Farm Direct',
      badgeColor: 'bg-food-orange'
    },
    {
      id: 3,
      name: 'Heritage Diamond Ring',
      description: 'Exquisite handcrafted diamond ring featuring brilliant-cut center stone',
      price: 2899,
      rating: 5.0,
      reviews: 28,
      prepTime: '2-3 business days',
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=300&fit=crop&crop=center',
      category: 'Fine Jewelry',
      badge: 'Handcrafted',
      badgeColor: 'bg-jewelry-gold'
    },
    {
      id: 4,
      name: 'Minimalist Pod',
      description: 'Contemporary living solution featuring sustainable design and premium materials',
      price: 89000,
      rating: 4.9,
      reviews: 12,
      prepTime: '6-8 weeks delivery',
      image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=300&fit=crop&crop=center',
      category: 'Modern Dwellings',
      badge: 'Available',
      badgeColor: 'bg-house-black'
    }
  ];

  const formatPrice = (price: number, id: number) => {
    if (id === 4) {
      return `LKR ${(price * 300 / 1000).toFixed(0)}K`; // Approximate conversion for the expensive item
    }
    return `LKR ${price.toFixed(2)}`;
  };

  const handleAddToCart = async (product: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      await cartApi.addToCart(product.id.toString(), 1);
      triggerCartUpdate();
      toast.success(`${product.name} added to cart`);
    } catch (error) {
      console.error("Failed to add to cart:", error);
      toast.error("Failed to add to cart");
    }
  };

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-20 animate-fade-scale">
          <h2 className="text-4xl lg:text-6xl luxury-heading text-old-money-primary mb-8">
            Featured
            <span className="block italic text-old-money-secondary mt-2">
              Selections
            </span>
          </h2>
          <p className="text-xl text-old-money-secondary max-w-2xl mx-auto body-text font-light leading-relaxed">
            Discover our most sought-after pieces, carefully curated for their exceptional quality and timeless appeal
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((product, index) => (
            <Link key={product.id} to={`/product/${product.id}`}>
              <Card className="overflow-hidden hover:shadow-2xl transition-all duration-500 group border-0 shadow-lg bg-card cursor-pointer animate-fade-scale"
                    style={{ animationDelay: `${index * 150}ms` }}>
                <div className="relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className={`${product.badgeColor} text-white text-sm px-3 py-1.5 rounded-full font-medium shadow-lg body-text`}>
                      {product.badge}
                    </span>
                  </div>
                  <button 
                    className="absolute top-4 right-4 bg-card bg-opacity-90 rounded-full p-2 shadow-lg hover:bg-opacity-100 transition-all hover:scale-110"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    <Heart className="w-5 h-5 text-old-money-secondary hover:text-red-500 transition-colors" />
                  </button>
                  {product.originalPrice && (
                    <div className="absolute top-4 right-16">
                      <span className="bg-destructive text-destructive-foreground text-sm px-3 py-1.5 rounded-full font-medium shadow-lg body-text">
                        ${(product.originalPrice - product.price).toFixed(0)} OFF
                      </span>
                    </div>
                  )}
                </div>
                
                <CardContent className="p-6">
                  <div className="mb-4">
                    <h3 className="luxury-heading text-xl text-old-money-primary mb-2">{product.name}</h3>
                    <p className="text-old-money-secondary text-sm mb-2 leading-relaxed body-text">{product.description}</p>
                    <p className="text-old-money-muted text-sm font-medium body-text">{product.category}</p>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                        <span className="text-sm font-semibold text-old-money-primary body-text">{product.rating}</span>
                      </div>
                      <span className="text-gray-300">•</span>
                      <span className="text-sm text-old-money-secondary body-text">({product.reviews})</span>
                    </div>
                    <div className="flex items-center text-old-money-secondary">
                      <Clock className="w-4 h-4 mr-1" />
                      <span className="text-sm body-text">{product.prepTime}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold luxury-heading text-old-money-primary">
                        {formatPrice(product.price, product.id)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-sm text-old-money-muted line-through body-text">
                          ${product.originalPrice}
                        </span>
                      )}
                    </div>
                    <Button 
                      className="bg-old-money-primary hover:bg-old-money-charcoal text-white group-hover:scale-105 transition-all rounded-lg px-6 py-2 body-text"
                      onClick={(e) => handleAddToCart(product, e)}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      {product.id === 4 ? 'View Details' : 'Add to Cart'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="text-center mt-16">
          <Button className="bg-old-money-charcoal hover:bg-gray-800 text-white px-10 py-4 text-lg font-medium tracking-wide body-text">
            View All Collections
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
