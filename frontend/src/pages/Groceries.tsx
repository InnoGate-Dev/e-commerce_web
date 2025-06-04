
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Plus, Heart, Filter, Search } from 'lucide-react';

const Groceries = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Fruits', 'Vegetables', 'Dairy', 'Meat', 'Grains', 'Snacks', 'Beverages'];

  const products = [
    {
      id: 1,
      name: 'Organic Bananas',
      category: 'Fruits',
      price: 2.99,
      originalPrice: 3.99,
      unit: 'per lb',
      rating: 4.8,
      reviews: 156,
      image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=300&h=300&fit=crop',
      organic: true,
      inStock: true
    },
    {
      id: 2,
      name: 'Fresh Spinach',
      category: 'Vegetables',
      price: 3.49,
      unit: 'per bunch',
      rating: 4.6,
      reviews: 89,
      image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=300&h=300&fit=crop',
      organic: true,
      inStock: true
    },
    {
      id: 3,
      name: 'Whole Milk',
      category: 'Dairy',
      price: 4.99,
      unit: 'per gallon',
      rating: 4.7,
      reviews: 234,
      image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=300&h=300&fit=crop',
      organic: false,
      inStock: true
    },
    {
      id: 4,
      name: 'Fresh Chicken Breast',
      category: 'Meat',
      price: 8.99,
      unit: 'per lb',
      rating: 4.5,
      reviews: 178,
      image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=300&h=300&fit=crop',
      organic: false,
      inStock: true
    },
    {
      id: 5,
      name: 'Brown Rice',
      category: 'Grains',
      price: 6.49,
      unit: 'per 2lb bag',
      rating: 4.9,
      reviews: 312,
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&h=300&fit=crop',
      organic: true,
      inStock: true
    },
    {
      id: 6,
      name: 'Mixed Nuts',
      category: 'Snacks',
      price: 12.99,
      originalPrice: 15.99,
      unit: 'per container',
      rating: 4.4,
      reviews: 67,
      image: 'https://images.unsplash.com/photo-1529258283598-8d6fe60b27f4?w=300&h=300&fit=crop',
      organic: false,
      inStock: false
    }
  ];

  const filteredProducts = selectedCategory === 'All' 
    ? products 
    : products.filter(product => product.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-50 font-['Inter',sans-serif]">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-blue-600 text-white py-16 animate-slide-up">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-4 font-['Poppins',sans-serif]">
              Fresh Groceries Delivered
            </h1>
            <p className="text-xl mb-8 text-green-100">
              Get fresh, quality groceries delivered to your door in under 2 hours
            </p>
            
            {/* Search bar */}
            <div className="bg-white rounded-2xl p-3 max-w-2xl mx-auto shadow-lg">
              <div className="flex items-center gap-3">
                <Search className="w-5 h-5 text-gray-400 ml-3" />
                <input
                  type="text"
                  placeholder="Search for groceries..."
                  className="flex-1 bg-transparent border-0 focus:outline-none text-gray-700 placeholder-gray-400 py-2"
                />
                <Button className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-6 py-2 rounded-xl">
                  Search
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-8 bg-white border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 font-['Poppins',sans-serif]">Shop by Category</h2>
            <Button variant="outline" className="flex items-center gap-2 hover:bg-green-50 hover:border-green-300">
              <Filter className="w-4 h-4" />
              Filters
            </Button>
          </div>
          
          <div className="flex gap-3 overflow-x-auto pb-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                className={`whitespace-nowrap transition-all duration-200 ${
                  selectedCategory === category 
                    ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white shadow-md' 
                    : 'hover:bg-green-50 hover:border-green-300 hover:text-green-700'
                }`}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product, index) => (
              <Card 
                key={product.id} 
                className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-md bg-white animate-fade-scale"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                    {product.organic && (
                      <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                        Organic
                      </span>
                    )}
                    {product.originalPrice && (
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                        Sale
                      </span>
                    )}
                  </div>
                  <button className="absolute top-3 right-3 bg-white bg-opacity-90 rounded-full p-2 shadow-md hover:bg-opacity-100 transition-all duration-200 hover:scale-110">
                    <Heart className="w-4 h-4 text-gray-600 hover:text-red-500" />
                  </button>
                  {!product.inStock && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>
                
                <CardContent className="p-4">
                  <div className="mb-3">
                    <h3 className="font-semibold text-lg text-gray-900 mb-1 font-['Poppins',sans-serif]">{product.name}</h3>
                    <p className="text-green-600 text-sm font-medium">{product.category}</p>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm font-medium text-gray-700">{product.rating}</span>
                      </div>
                      <span className="text-gray-300">•</span>
                      <span className="text-sm text-gray-600">({product.reviews})</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-bold text-gray-900">${product.price}</span>
                        {product.originalPrice && (
                          <span className="text-sm text-gray-400 line-through">${product.originalPrice}</span>
                        )}
                      </div>
                      <span className="text-xs text-gray-500">{product.unit}</span>
                    </div>
                    <Button 
                      className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-4 py-2 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
                      disabled={!product.inStock}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No products found in this category.</p>
              <Button 
                onClick={() => setSelectedCategory('All')}
                className="mt-4 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white"
              >
                View All Products
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Groceries;
