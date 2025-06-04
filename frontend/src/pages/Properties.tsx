import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Bed, Bath, Square, Heart, Filter, Search, Phone } from 'lucide-react';

const Properties = () => {
  const [selectedType, setSelectedType] = useState('All');

  const propertyTypes = ['All', 'For Sale', 'For Rent', 'Apartments', 'Houses', 'Condos', 'Commercial'];

  const properties = [
    {
      id: 1,
      title: 'Modern Downtown Apartment',
      type: 'For Rent',
      price: 2500,
      priceType: 'month',
      beds: 2,
      baths: 2,
      sqft: 1200,
      address: '123 Main St, Downtown',
      image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500&h=300&fit=crop',
      agent: 'Sarah Johnson',
      agency: 'Prime Real Estate',
      featured: true
    },
    {
      id: 2,
      title: 'Luxury Family Home',
      type: 'For Sale',
      price: 850000,
      priceType: 'sale',
      beds: 4,
      baths: 3,
      sqft: 2800,
      address: '456 Oak Avenue, Suburbs',
      image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=500&h=300&fit=crop',
      agent: 'Mike Davis',
      agency: 'Elite Properties',
      featured: false
    },
    {
      id: 3,
      title: 'Cozy Studio Loft',
      type: 'For Rent',
      price: 1200,
      priceType: 'month',
      beds: 1,
      baths: 1,
      sqft: 600,
      address: '789 Artist Quarter, Creative District',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=500&h=300&fit=crop',
      agent: 'Emma Wilson',
      agency: 'Urban Living',
      featured: true
    },
    {
      id: 4,
      title: 'Waterfront Condo',
      type: 'For Sale',
      price: 1200000,
      priceType: 'sale',
      beds: 3,
      baths: 2,
      sqft: 1800,
      address: '321 Seaside Drive, Waterfront',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=500&h=300&fit=crop',
      agent: 'Robert Chen',
      agency: 'Coastal Realty',
      featured: false
    },
    {
      id: 5,
      title: 'Commercial Office Space',
      type: 'Commercial',
      price: 5000,
      priceType: 'month',
      beds: 0,
      baths: 2,
      sqft: 3000,
      address: '555 Business Park, Financial District',
      image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=500&h=300&fit=crop',
      agent: 'Lisa Anderson',
      agency: 'Commercial Plus',
      featured: true
    },
    {
      id: 6,
      title: 'Suburban Townhouse',
      type: 'For Rent',
      price: 1800,
      priceType: 'month',
      beds: 3,
      baths: 2,
      sqft: 1600,
      address: '888 Maple Street, Quiet Neighborhood',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=500&h=300&fit=crop',
      agent: 'David Brown',
      agency: 'Neighborhood Homes',
      featured: false
    }
  ];

  const filteredProperties = selectedType === 'All' 
    ? properties 
    : properties.filter(property => property.type === selectedType);

  const formatPrice = (price, type) => {
    if (type === 'sale') {
      return `$${price.toLocaleString()}`;
    }
    return `$${price.toLocaleString()}/mo`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-16 animate-slide-up">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">
              Find Your Dream Property
            </h1>
            <p className="text-xl mb-8">
              Discover the perfect home, apartment, or commercial space
            </p>
            
            {/* Search bar */}
            <div className="bg-white rounded-2xl p-3 max-w-2xl mx-auto">
              <div className="flex items-center gap-3">
                <Search className="w-5 h-5 text-gray-400 ml-3" />
                <input
                  type="text"
                  placeholder="Search by location, property type..."
                  className="flex-1 bg-transparent border-0 focus:outline-none text-gray-700 placeholder-gray-400"
                />
                <Button className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700">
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
            <h2 className="text-2xl font-bold text-gray-900">Property Listings</h2>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Advanced Filters
            </Button>
          </div>
          
          <div className="flex gap-3 overflow-x-auto pb-2">
            {propertyTypes.map((type) => (
              <Button
                key={type}
                variant={selectedType === type ? "default" : "outline"}
                onClick={() => setSelectedType(type)}
                className={`whitespace-nowrap ${
                  selectedType === type 
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white' 
                    : 'hover:bg-gray-50'
                }`}
              >
                {type}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Properties Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.map((property) => (
              <Card key={property.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-md animate-fade-scale">
                <div className="relative">
                  <img
                    src={property.image}
                    alt={property.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="bg-indigo-600 text-white text-xs px-2 py-1 rounded-full font-medium">
                      {property.type}
                    </span>
                    {property.featured && (
                      <span className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                        Featured
                      </span>
                    )}
                  </div>
                  <button className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md hover:bg-gray-50 transition-colors">
                    <Heart className="w-4 h-4 text-gray-600" />
                  </button>
                  <div className="absolute bottom-3 left-3 bg-white rounded-lg px-3 py-1">
                    <span className="text-lg font-bold text-indigo-600">
                      {formatPrice(property.price, property.priceType)}
                    </span>
                  </div>
                </div>
                
                <CardContent className="p-4">
                  <div className="mb-3">
                    <h3 className="font-bold text-lg text-gray-900 mb-1">{property.title}</h3>
                    <div className="flex items-center text-gray-600 text-sm">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{property.address}</span>
                    </div>
                  </div>

                  {property.beds > 0 && (
                    <div className="flex items-center gap-6 mb-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Bed className="w-4 h-4" />
                        <span>{property.beds} beds</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Bath className="w-4 h-4" />
                        <span>{property.baths} baths</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Square className="w-4 h-4" />
                        <span>{property.sqft} sqft</span>
                      </div>
                    </div>
                  )}

                  <div className="border-t pt-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{property.agent}</p>
                        <p className="text-xs text-gray-600">{property.agency}</p>
                      </div>
                      <Button className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white">
                        <Phone className="w-4 h-4 mr-1" />
                        Contact
                      </Button>
                    </div>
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

export default Properties;
