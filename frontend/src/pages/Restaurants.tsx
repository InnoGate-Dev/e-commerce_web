
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Clock, MapPin, Filter, Search } from 'lucide-react';

const Restaurants = () => {
  const [selectedCuisine, setSelectedCuisine] = useState('All');

  const cuisines = ['All', 'Italian', 'Chinese', 'Indian', 'Mexican', 'Thai', 'American', 'Mediterranean'];

  const restaurants = [
    {
      id: 1,
      name: "Mario's Italian Kitchen",
      cuisine: 'Italian',
      rating: 4.8,
      reviews: 1250,
      deliveryTime: '25-35 min',
      deliveryFee: '$2.99',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop',
      promo: 'Free delivery on orders $25+',
      distance: '1.2 km'
    },
    {
      id: 2,
      name: 'Golden Dragon',
      cuisine: 'Chinese',
      rating: 4.6,
      reviews: 890,
      deliveryTime: '30-40 min',
      deliveryFee: '$3.49',
      image: 'https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=400&h=300&fit=crop',
      promo: '20% off first order',
      distance: '2.1 km'
    },
    {
      id: 3,
      name: 'Spice Garden',
      cuisine: 'Indian',
      rating: 4.7,
      reviews: 567,
      deliveryTime: '25-30 min',
      deliveryFee: '$2.49',
      image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop',
      promo: 'Buy 1 Get 1 Free on selected items',
      distance: '0.8 km'
    },
    {
      id: 4,
      name: 'Taco Fiesta',
      cuisine: 'Mexican',
      rating: 4.5,
      reviews: 743,
      deliveryTime: '20-30 min',
      deliveryFee: '$1.99',
      image: 'https://images.unsplash.com/photo-1565299585323-38174c4a6c51?w=400&h=300&fit=crop',
      promo: 'Happy Hour: 50% off drinks',
      distance: '1.5 km'
    },
    {
      id: 5,
      name: 'Bangkok Street',
      cuisine: 'Thai',
      rating: 4.9,
      reviews: 432,
      deliveryTime: '35-45 min',
      deliveryFee: '$3.99',
      image: 'https://images.unsplash.com/photo-1559847844-d312473ca9d1?w=400&h=300&fit=crop',
      promo: 'Free spring rolls with any order',
      distance: '2.8 km'
    },
    {
      id: 6,
      name: 'The Burger Joint',
      cuisine: 'American',
      rating: 4.4,
      reviews: 1156,
      deliveryTime: '15-25 min',
      deliveryFee: '$2.49',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
      promo: 'Double cheese for free',
      distance: '0.5 km'
    }
  ];

  const filteredRestaurants = selectedCuisine === 'All' 
    ? restaurants 
    : restaurants.filter(restaurant => restaurant.cuisine === selectedCuisine);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16 animate-slide-up">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">
              Discover Amazing Restaurants
            </h1>
            <p className="text-xl mb-8">
              Order from the best restaurants in your city
            </p>
            
            {/* Search bar */}
            <div className="bg-white rounded-2xl p-3 max-w-2xl mx-auto">
              <div className="flex items-center gap-3">
                <Search className="w-5 h-5 text-gray-400 ml-3" />
                <input
                  type="text"
                  placeholder="Search restaurants or cuisines..."
                  className="flex-1 bg-transparent border-0 focus:outline-none text-gray-700 placeholder-gray-400"
                />
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  Search
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">All Restaurants</h2>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filters
            </Button>
          </div>
          
          <div className="flex gap-3 overflow-x-auto pb-2">
            {cuisines.map((cuisine) => (
              <Button
                key={cuisine}
                variant={selectedCuisine === cuisine ? "default" : "outline"}
                onClick={() => setSelectedCuisine(cuisine)}
                className={`whitespace-nowrap ${
                  selectedCuisine === cuisine 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                    : 'hover:bg-gray-50'
                }`}
              >
                {cuisine}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Restaurant Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRestaurants.map((restaurant) => (
              <Card key={restaurant.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-md animate-fade-scale">
                <div className="relative">
                  <img
                    src={restaurant.image}
                    alt={restaurant.name}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                      {restaurant.promo}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3 bg-white rounded-full px-2 py-1 text-xs font-medium">
                    {restaurant.deliveryTime}
                  </div>
                </div>
                
                <CardContent className="p-4">
                  <div className="mb-3">
                    <h3 className="font-bold text-lg text-gray-900 mb-1">{restaurant.name}</h3>
                    <p className="text-blue-600 text-sm font-medium">{restaurant.cuisine}</p>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm font-medium">{restaurant.rating}</span>
                      </div>
                      <span className="text-gray-300">•</span>
                      <span className="text-sm text-gray-600">({restaurant.reviews})</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span className="text-sm">{restaurant.distance}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">{restaurant.deliveryTime}</span>
                      <span className="text-gray-300">•</span>
                      <span className="text-sm text-gray-600">{restaurant.deliveryFee}</span>
                    </div>
                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                      Order Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Restaurants;
