
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Eye, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const FeaturedCollections = () => {
  const products = [
    {
      id: 1,
      name: 'Organic Heirloom Avocados',
      category: 'Organic Produce',
      price: 4.99,
      originalPrice: 6.99,
      rating: 4.8,
      reviews: 342,
      image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&h=400&fit=crop',
      badge: 'Certified Organic',
      type: 'grocery'
    },
    {
      id: 3,
      name: 'Heritage Diamond Ring',
      category: 'Fine Jewelry',
      price: 2899,
      rating: 5.0,
      reviews: 28,
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop',
      badge: 'Handcrafted',
      type: 'jewelry'
    },
    {
      id: 4,
      name: 'Minimalist Pod',
      category: 'Modern Dwellings',
      price: 89000,
      rating: 4.9,
      reviews: 12,
      image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=400&fit=crop',
      badge: 'Available',
      type: 'house'
    },
    {
      id: 2,
      name: 'Heritage Tomatoes',
      category: 'Artisan Produce',
      price: 5.99,
      rating: 4.7,
      reviews: 156,
      image: 'https://images.unsplash.com/photo-1546470427-e650e3a26abe?w=400&h=400&fit=crop',
      badge: 'Farm Direct',
      type: 'grocery'
    }
  ];

  const getProductStyle = (type) => {
    switch(type) {
      case 'grocery':
        return 'bg-food-light-green border-food-green border-opacity-20';
      case 'jewelry':
        return 'bg-jewelry-black text-white border-amber-600 border-opacity-20';
      case 'house':
        return 'bg-house-black text-white border-gray-600 border-opacity-20';
      default:
        return 'bg-white border-gray-200';
    }
  };

  const formatPrice = (price, type) => {
    if (type === 'house') {
      return `$${(price / 1000)}K`;
    }
    return `$${price}`;
  };

  return (
    <section className="py-24 bg-old-money-stone">
      <div className="container mx-auto px-4">
        <div className="text-center mb-20 animate-fade-scale">
          <h2 className="text-4xl lg:text-6xl luxury-heading text-old-money-primary mb-8">
            Featured
            <span className="block italic text-old-money-secondary mt-2">
              Collections
            </span>
          </h2>
          <p className="text-xl text-old-money-secondary max-w-2xl mx-auto body-text font-light leading-relaxed">
            Carefully selected pieces representing the finest in each category, chosen for their exceptional quality and timeless appeal.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((product, index) => (
            <Link key={product.id} to={`/product/${product.id}`}>
              <Card 
                className={`overflow-hidden hover:shadow-xl transition-all duration-300 group border cursor-pointer ${getProductStyle(product.type)} animate-fade-scale`}
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-4 left-4">
                    <span className={`text-xs px-3 py-1.5 font-medium tracking-wide ${
                      product.type === 'grocery' ? 'bg-food-green text-white' :
                      product.type === 'jewelry' ? 'bg-amber-600 text-white' :
                      'bg-gray-800 text-white'
                    }`}>
                      {product.badge}
                    </span>
                  </div>
                  <div className="absolute top-4 right-4 flex gap-2">
                    {product.type === 'jewelry' && (
                      <button 
                        className="bg-white bg-opacity-90 rounded-full p-2 hover:bg-opacity-100 transition-colors"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                      >
                        <Eye className="w-4 h-4 text-gray-700" />
                      </button>
                    )}
                    <button 
                      className="bg-white bg-opacity-90 rounded-full p-2 hover:bg-opacity-100 transition-colors"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                    >
                      <Heart className="w-4 h-4 text-gray-700" />
                    </button>
                  </div>
                </div>
                
                <CardContent className="p-6">
                  <div className="mb-4">
                    <p className={`text-sm font-medium mb-2 tracking-wide body-text ${
                      product.type === 'jewelry' || product.type === 'house' ? 'text-gray-300' : 'text-old-money-secondary'
                    }`}>
                      {product.category}
                    </p>
                    <h3 className={`luxury-heading text-lg ${
                      product.type === 'jewelry' || product.type === 'house' ? 'text-white' : 'text-old-money-primary'
                    }`}>
                      {product.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                      <span className={`text-sm font-medium body-text ${
                        product.type === 'jewelry' || product.type === 'house' ? 'text-white' : 'text-old-money-primary'
                      }`}>
                        {product.rating}
                      </span>
                    </div>
                    <span className="text-gray-400">•</span>
                    <span className={`text-sm body-text ${
                      product.type === 'jewelry' || product.type === 'house' ? 'text-gray-300' : 'text-old-money-secondary'
                    }`}>
                      ({product.reviews})
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`text-xl font-bold luxury-heading ${
                        product.type === 'jewelry' || product.type === 'house' ? 'text-white' : 'text-old-money-primary'
                      }`}>
                        {formatPrice(product.price, product.type)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-sm text-old-money-muted line-through body-text">
                          ${product.originalPrice}
                        </span>
                      )}
                    </div>
                    <Button 
                      className={`${
                        product.type === 'grocery' ? 'btn-food' :
                        product.type === 'jewelry' ? 'btn-jewelry' :
                        'btn-house'
                      } px-6 py-2 text-sm tracking-wide`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                    >
                      {product.type === 'house' ? 'View' : 'Select'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="text-center mt-16">
          <Button className="bg-old-money-charcoal hover:bg-gray-800 text-white px-10 py-4 text-lg font-medium tracking-wide">
            View All Collections
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedCollections;
