
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Pizza, Salad, Coffee, ShoppingBag, Home, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';

const Categories = () => {
  const categories = [
    {
      id: 1,
      name: 'Restaurants',
      path: '/restaurants',
      icon: <Pizza className="w-8 h-8" />,
      description: 'Delicious food from top restaurants',
      color: 'text-red-500',
      bgColor: 'bg-gradient-to-br from-red-50 to-orange-50 hover:from-red-100 hover:to-orange-100',
      count: '125+ places'
    },
    {
      id: 2,
      name: 'Fast Food',
      path: '/restaurants',
      icon: <Utensils className="w-8 h-8" />,
      description: 'Quick bites & fast food',
      color: 'text-orange-500',
      bgColor: 'bg-gradient-to-br from-orange-50 to-yellow-50 hover:from-orange-100 hover:to-yellow-100',
      count: '89+ places'
    },
    {
      id: 3,
      name: 'Groceries',
      path: '/groceries',
      icon: <Salad className="w-8 h-8" />,
      description: 'Fresh groceries & healthy options',
      color: 'text-green-500',
      bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100',
      count: '67+ stores'
    },
    {
      id: 4,
      name: 'Beverages',
      path: '/restaurants',
      icon: <Coffee className="w-8 h-8" />,
      description: 'Coffee, drinks & beverages',
      color: 'text-amber-600',
      bgColor: 'bg-gradient-to-br from-amber-50 to-yellow-50 hover:from-amber-100 hover:to-yellow-100',
      count: '45+ cafes'
    },
    {
      id: 5,
      name: 'Fashion',
      path: '/fashion',
      icon: <ShoppingBag className="w-8 h-8" />,
      description: 'Clothing & fashion accessories',
      color: 'text-purple-500',
      bgColor: 'bg-gradient-to-br from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100',
      count: '234+ brands'
    },
    {
      id: 6,
      name: 'Properties',
      path: '/properties',
      icon: <Home className="w-8 h-8" />,
      description: 'Real estate & property rentals',
      color: 'text-blue-500',
      bgColor: 'bg-gradient-to-br from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100',
      count: '156+ listings'
    }
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-gray-50 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            What are you looking for?
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Choose from our wide range of categories and get everything delivered to your doorstep
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((category) => (
            <Link key={category.id} to={category.path}>
              <Card 
                className={`${category.bgColor} border-0 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl group h-full`}
              >
                <CardContent className="p-6 text-center h-full flex flex-col justify-between">
                  <div>
                    <div className={`${category.color} mb-4 flex justify-center group-hover:scale-110 transition-transform duration-300`}>
                      {category.icon}
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2 text-lg">{category.name}</h3>
                    <p className="text-sm text-gray-600 mb-3 leading-relaxed">{category.description}</p>
                  </div>
                  <p className="text-xs text-gray-500 font-medium">{category.count}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
