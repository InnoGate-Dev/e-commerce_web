
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Star, Heart, Filter, Search, Plus, ShoppingBag, 
  MapPin, Bed, Bath, Square, Phone, Clock 
} from 'lucide-react';
import { RecommendationList } from '@/components/RecommendationList';
import { ShopRecommendations } from '@/components/ShopRecommendations';

const ProductShowcase = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState('All');

  const sections = ['All', 'Groceries', 'Fashion', 'Properties', 'Restaurants'];

  // Groceries Products
  const groceriesProducts = [
    {
      id: 'g1',
      name: 'Organic Bananas',
      category: 'Fruits',
      price: 2.99,
      originalPrice: 3.99,
      unit: 'per lb',
      rating: 4.8,
      reviews: 156,
      image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=300&h=300&fit=crop',
      section: 'Groceries',
      organic: true
    },
    {
      id: 'g2',
      name: 'Fresh Spinach',
      category: 'Vegetables',
      price: 3.49,
      unit: 'per bunch',
      rating: 4.6,
      reviews: 89,
      image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=300&h=300&fit=crop',
      section: 'Groceries',
      organic: true
    },
    {
      id: 'g3',
      name: 'Whole Milk',
      category: 'Dairy',
      price: 4.99,
      unit: 'per gallon',
      rating: 4.7,
      reviews: 234,
      image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=300&h=300&fit=crop',
      section: 'Groceries'
    },
    {
      id: 'g4',
      name: 'Brown Rice',
      category: 'Grains',
      price: 6.49,
      unit: 'per 2lb bag',
      rating: 4.9,
      reviews: 312,
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&h=300&fit=crop',
      section: 'Groceries',
      organic: true
    }
  ];

  // Fashion Products
  const fashionProducts = [
    {
      id: 'f1',
      name: 'Classic Denim Jacket',
      category: 'Men',
      price: 89.99,
      originalPrice: 129.99,
      rating: 4.8,
      reviews: 234,
      image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=500&fit=crop',
      section: 'Fashion',
      brand: 'Urban Style',
      sale: true
    },
    {
      id: 'f2',
      name: 'Floral Summer Dress',
      category: 'Women',
      price: 79.99,
      rating: 4.9,
      reviews: 156,
      image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=500&fit=crop',
      section: 'Fashion',
      brand: 'Bella Fashion'
    },
    {
      id: 'f3',
      name: 'Leather Crossbody Bag',
      category: 'Accessories',
      price: 149.99,
      originalPrice: 199.99,
      rating: 4.6,
      reviews: 312,
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=500&fit=crop',
      section: 'Fashion',
      brand: 'Luxury Leather',
      sale: true
    },
    {
      id: 'f4',
      name: 'Running Sneakers',
      category: 'Shoes',
      price: 119.99,
      rating: 4.5,
      reviews: 445,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=500&fit=crop',
      section: 'Fashion',
      brand: 'SportMax'
    }
  ];

  // Properties
  const propertiesProducts = [
    {
      id: 'p1',
      title: 'Modern Downtown Apartment',
      type: 'For Rent',
      price: 2500,
      priceType: 'month',
      beds: 2,
      baths: 2,
      sqft: 1200,
      address: '123 Main St, Downtown',
      image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500&h=300&fit=crop',
      section: 'Properties',
      agent: 'Sarah Johnson',
      featured: true
    },
    {
      id: 'p2',
      title: 'Luxury Family Home',
      type: 'For Sale',
      price: 850000,
      priceType: 'sale',
      beds: 4,
      baths: 3,
      sqft: 2800,
      address: '456 Oak Avenue, Suburbs',
      image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=500&h=300&fit=crop',
      section: 'Properties',
      agent: 'Mike Davis'
    },
    {
      id: 'p3',
      title: 'Waterfront Condo',
      type: 'For Sale',
      price: 1200000,
      priceType: 'sale',
      beds: 3,
      baths: 2,
      sqft: 1800,
      address: '321 Seaside Drive, Waterfront',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=500&h=300&fit=crop',
      section: 'Properties',
      agent: 'Robert Chen'
    }
  ];

  // Restaurants
  const restaurantsProducts = [
    {
      id: 'r1',
      name: "Mario's Italian Kitchen",
      cuisine: 'Italian',
      rating: 4.8,
      reviews: 1250,
      deliveryTime: '25-35 min',
      deliveryFee: '$2.99',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop',
      section: 'Restaurants',
      promo: 'Free delivery on orders $25+',
      distance: '1.2 km'
    },
    {
      id: 'r2',
      name: 'Golden Dragon',
      cuisine: 'Chinese',
      rating: 4.6,
      reviews: 890,
      deliveryTime: '30-40 min',
      deliveryFee: '$3.49',
      image: 'https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=400&h=300&fit=crop',
      section: 'Restaurants',
      promo: '20% off first order',
      distance: '2.1 km'
    },
    {
      id: 'r3',
      name: 'Spice Garden',
      cuisine: 'Indian',
      rating: 4.7,
      reviews: 567,
      deliveryTime: '25-30 min',
      deliveryFee: '$2.49',
      image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop',
      section: 'Restaurants',
      promo: 'Buy 1 Get 1 Free',
      distance: '0.8 km'
    }
  ];

  const allProducts = [
    ...groceriesProducts,
    ...fashionProducts,
    ...propertiesProducts,
    ...restaurantsProducts
  ];

  // Filter products based on search and section
  const filteredProducts = allProducts.filter((product: any) => {
    const matchesSection = selectedSection === 'All' || product.section === selectedSection;
    const searchLower = searchQuery.toLowerCase();
    
    const matchesSearch = searchQuery === '' || 
      (product.name && product.name.toLowerCase().includes(searchLower)) ||
      (product.title && product.title.toLowerCase().includes(searchLower)) ||
      (product.category && product.category.toLowerCase().includes(searchLower)) ||
      (product.cuisine && product.cuisine.toLowerCase().includes(searchLower)) ||
      (product.brand && product.brand.toLowerCase().includes(searchLower)) ||
      (product.type && product.type.toLowerCase().includes(searchLower));
    
    return matchesSection && matchesSearch;
  });

  // Render different card types based on section
  const renderProductCard = (product: any) => {
    if (product.section === 'Groceries') {
      return (
        <Card key={product.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-md bg-white animate-fade-scale">
          <div className="relative">
            <img src={product.image} alt={product.name} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              {product.organic && (
                <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">Organic</span>
              )}
              {product.originalPrice && (
                <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">Sale</span>
              )}
            </div>
            <button className="absolute top-3 right-3 bg-white bg-opacity-90 rounded-full p-2 shadow-md hover:bg-opacity-100 transition-all">
              <Heart className="w-4 h-4 text-gray-600 hover:text-red-500" />
            </button>
          </div>
          
          <CardContent className="p-4">
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-lg text-gray-900 font-['Poppins',sans-serif]">{product.name}</h3>
                <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium">Groceries</span>
              </div>
              <p className="text-green-600 text-sm font-medium">{product.category}</p>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-sm font-medium text-gray-700">{product.rating}</span>
              </div>
              <span className="text-gray-300">•</span>
              <span className="text-sm text-gray-600">({product.reviews})</span>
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
              <Button className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-4 py-2 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg">
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }

    if (product.section === 'Fashion') {
      return (
        <Card key={product.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-md animate-fade-scale">
          <div className="relative">
            <img src={product.image} alt={product.name} className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300" />
            <div className="absolute top-3 left-3">
              {product.sale && (
                <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">Sale</span>
              )}
            </div>
            <button className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md hover:bg-gray-50 transition-colors">
              <Heart className="w-4 h-4 text-gray-600" />
            </button>
          </div>
          
          <CardContent className="p-4">
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-lg text-gray-900">{product.name}</h3>
                <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full font-medium">Fashion</span>
              </div>
              <p className="text-purple-600 text-sm font-medium">{product.brand}</p>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-sm font-medium">{product.rating}</span>
              </div>
              <span className="text-gray-300">•</span>
              <span className="text-sm text-gray-600">({product.reviews})</span>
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
      );
    }

    if (product.section === 'Properties') {
      const formatPrice = (price: number, type: string) => {
        if (type === 'sale') {
          return `$${price.toLocaleString()}`;
        }
        return `$${price.toLocaleString()}/mo`;
      };

      return (
        <Card key={product.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-md animate-fade-scale">
          <div className="relative">
            <img src={product.image} alt={product.title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
            <div className="absolute top-3 left-3 flex gap-2">
              <span className="bg-indigo-600 text-white text-xs px-2 py-1 rounded-full font-medium">{product.type}</span>
              {product.featured && (
                <span className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-medium">Featured</span>
              )}
            </div>
            <button className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md hover:bg-gray-50 transition-colors">
              <Heart className="w-4 h-4 text-gray-600" />
            </button>
            <div className="absolute bottom-3 left-3 bg-white rounded-lg px-3 py-1">
              <span className="text-lg font-bold text-indigo-600">
                {formatPrice(product.price, product.priceType)}
              </span>
            </div>
          </div>
          
          <CardContent className="p-4">
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-lg text-gray-900">{product.title}</h3>
                <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full font-medium">Properties</span>
              </div>
              <div className="flex items-center text-gray-600 text-sm">
                <MapPin className="w-4 h-4 mr-1" />
                <span>{product.address}</span>
              </div>
            </div>

            {product.beds > 0 && (
              <div className="flex items-center gap-6 mb-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Bed className="w-4 h-4" />
                  <span>{product.beds} beds</span>
                </div>
                <div className="flex items-center gap-1">
                  <Bath className="w-4 h-4" />
                  <span>{product.baths} baths</span>
                </div>
                <div className="flex items-center gap-1">
                  <Square className="w-4 h-4" />
                  <span>{product.sqft} sqft</span>
                </div>
              </div>
            )}

            <div className="border-t pt-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{product.agent}</p>
                </div>
                <Button className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white">
                  <Phone className="w-4 h-4 mr-1" />
                  Contact
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    }

    if (product.section === 'Restaurants') {
      return (
        <Card key={product.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-md animate-fade-scale">
          <div className="relative">
            <img src={product.image} alt={product.name} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
            <div className="absolute top-3 left-3">
              <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">{product.promo}</span>
            </div>
            <div className="absolute top-3 right-3 bg-white rounded-full px-2 py-1 text-xs font-medium">
              {product.deliveryTime}
            </div>
          </div>
          
          <CardContent className="p-4">
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-lg text-gray-900">{product.name}</h3>
                <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-medium">Restaurants</span>
              </div>
              <p className="text-blue-600 text-sm font-medium">{product.cuisine}</p>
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
              <div className="flex items-center text-gray-600">
                <MapPin className="w-4 h-4 mr-1" />
                <span className="text-sm">{product.distance}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">{product.deliveryTime}</span>
                <span className="text-gray-300">•</span>
                <span className="text-sm text-gray-600">{product.deliveryFee}</span>
              </div>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                Order Now
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-['Inter',sans-serif]">
      {/* Hero Section with Search */}
      <section className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white py-20 animate-slide-up">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto text-center">
            <h1 className="text-5xl lg:text-6xl font-bold mb-6 font-['Poppins',sans-serif]">
              Discover Everything You Need
            </h1>
            <p className="text-xl mb-10 text-white/90">
              Browse through our entire collection of groceries, fashion, properties, and restaurants
            </p>
            
            {/* Search bar */}
            <div className="bg-white rounded-2xl p-4 max-w-3xl mx-auto shadow-2xl">
              <div className="flex items-center gap-4">
                <Search className="w-6 h-6 text-gray-400 ml-3" />
                <input
                  type="text"
                  placeholder="Search for products, properties, restaurants..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent border-0 focus:outline-none text-gray-700 placeholder-gray-400 py-3 text-lg"
                />
                <Button 
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl text-lg font-semibold shadow-md"
                  onClick={() => {/* Search logic */}}
                >
                  Search
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recommendations Section */}
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="space-y-12">
            <RecommendationList />
            <ShopRecommendations />
          </div>
        </div>
      </section>

      {/* Section Filters */}
      <section className="py-8 bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 font-['Poppins',sans-serif]">All Products</h2>
              <p className="text-gray-600 mt-1">{filteredProducts.length} items found</p>
            </div>
            <Button variant="outline" className="flex items-center gap-2 hover:bg-blue-50 hover:border-blue-300">
              <Filter className="w-4 h-4" />
              Filters
            </Button>
          </div>
          
          <div className="flex gap-3 overflow-x-auto pb-2">
            {sections.map((section) => (
              <Button
                key={section}
                variant={selectedSection === section ? "default" : "outline"}
                onClick={() => setSelectedSection(section)}
                className={`whitespace-nowrap transition-all duration-200 ${
                  selectedSection === section 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md scale-105' 
                    : 'hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700'
                }`}
              >
                {section}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {filteredProducts.length > 0 ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product) => renderProductCard(product))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="max-w-md mx-auto">
                <div className="bg-gray-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                  <Search className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-6">
                  We couldn't find any products matching "{searchQuery}". Try adjusting your search.
                </p>
                <Button 
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSection('All');
                  }}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                >
                  Clear Search
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default ProductShowcase;
