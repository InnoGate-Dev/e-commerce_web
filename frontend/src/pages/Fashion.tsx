
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Heart, Filter, Search, ShoppingBag } from 'lucide-react';

const Fashion = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Men', 'Women', 'Kids', 'Accessories', 'Shoes', 'Bags', 'Jewelry'];

  const products = [
    {
      id: 1,
      name: 'Classic Denim Jacket',
      category: 'Men',
      price: 89.99,
      originalPrice: 129.99,
      rating: 4.8,
      reviews: 234,
      image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=500&fit=crop',
      brand: 'Urban Style',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Blue', 'Black', 'Gray'],
      sale: true
    },
    {
      id: 2,
      name: 'Floral Summer Dress',
      category: 'Women',
      price: 79.99,
      rating: 4.9,
      reviews: 156,
      image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=500&fit=crop',
      brand: 'Bella Fashion',
      sizes: ['XS', 'S', 'M', 'L'],
      colors: ['Pink', 'Blue', 'White'],
      sale: false
    },
    {
      id: 3,
      name: 'Kids Rainbow T-Shirt',
      category: 'Kids',
      price: 24.99,
      rating: 4.7,
      reviews: 89,
      image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=400&h=500&fit=crop',
      brand: 'Little Stars',
      sizes: ['2T', '3T', '4T', '5T'],
      colors: ['Rainbow', 'Blue', 'Pink'],
      sale: false
    },
    {
      id: 4,
      name: 'Leather Crossbody Bag',
      category: 'Accessories',
      price: 149.99,
      originalPrice: 199.99,
      rating: 4.6,
      reviews: 312,
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=500&fit=crop',
      brand: 'Luxury Leather',
      sizes: ['One Size'],
      colors: ['Brown', 'Black', 'Tan'],
      sale: true
    },
    {
      id: 5,
      name: 'Running Sneakers',
      category: 'Shoes',
      price: 119.99,
      rating: 4.5,
      reviews: 445,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=500&fit=crop',
      brand: 'SportMax',
      sizes: ['7', '8', '9', '10', '11'],
      colors: ['White', 'Black', 'Gray'],
      sale: false
    },
    {
      id: 6,
      name: 'Gold Chain Necklace',
      category: 'Jewelry',
      price: 299.99,
      rating: 4.8,
      reviews: 67,
      image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=500&fit=crop',
      brand: 'Golden Elegance',
      sizes: ['16"', '18"', '20"'],
      colors: ['Gold', 'Silver', 'Rose Gold'],
      sale: false
    }
  ];

  const filteredProducts = selectedCategory === 'All' 
    ? products 
    : products.filter(product => product.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-16 animate-slide-up">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">
              Fashion That Fits Your Style
            </h1>
            <p className="text-xl mb-8">
              Discover the latest trends and timeless classics for every occasion
            </p>
            
            {/* Search bar */}
            <div className="bg-white rounded-2xl p-3 max-w-2xl mx-auto">
              <div className="flex items-center gap-3">
                <Search className="w-5 h-5 text-gray-400 ml-3" />
                <input
                  type="text"
                  placeholder="Search for clothing, accessories..."
                  className="flex-1 bg-transparent border-0 focus:outline-none text-gray-700 placeholder-gray-400"
                />
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                  Search
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-8 bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Shop by Category</h2>
            <Button variant="outline" className="flex items-center gap-2">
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
                className={`whitespace-nowrap ${
                  selectedCategory === category 
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white' 
                    : 'hover:bg-gray-50'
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
            {filteredProducts.map((product) => (
              <Card key={product.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-md animate-fade-scale">
                <div className="relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3">
                    {product.sale && (
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                        Sale
                      </span>
                    )}
                  </div>
                  <button className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md hover:bg-gray-50 transition-colors">
                    <Heart className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
                
                <CardContent className="p-4">
                  <div className="mb-3">
                    <h3 className="font-semibold text-lg text-gray-900 mb-1">{product.name}</h3>
                    <p className="text-purple-600 text-sm font-medium">{product.brand}</p>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm font-medium">{product.rating}</span>
                      </div>
                      <span className="text-gray-300">•</span>
                      <span className="text-sm text-gray-600">({product.reviews})</span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-xs text-gray-600 mb-1">Available sizes:</p>
                    <div className="flex gap-1">
                      {product.sizes.slice(0, 4).map((size) => (
                        <span key={size} className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {size}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold text-gray-900">${product.price}</span>
                      {product.originalPrice && (
                        <span className="text-sm text-gray-400 line-through">${product.originalPrice}</span>
                      )}
                    </div>
                    <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white">
                      <ShoppingBag className="w-4 h-4 mr-1" />
                      Add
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

export default Fashion;
