
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ShoppingCart, Sparkles, Home } from 'lucide-react';

const CategoryShowcase = () => {
  const categories = [
    {
      id: 'groceries',
      title: 'Fresh Provisions',
      subtitle: 'Curated Organic Selection',
      description: 'Handpicked organic produce, artisanal foods, and premium ingredients sourced from trusted farms and producers.',
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=400&fit=crop',
      icon: ShoppingCart,
      link: '/groceries',
      bgColor: 'bg-food-light-green',
      textColor: 'text-food-green',
      buttonColor: 'btn-food'
    },
    {
      id: 'jewelry',
      title: 'Fine Jewelry',
      subtitle: 'Exquisite Craftsmanship',
      description: 'Timeless pieces featuring precious metals, rare gemstones, and exceptional artistry from renowned jewelers.',
      image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&h=400&fit=crop',
      icon: Sparkles,
      link: '/fashion',
      bgColor: 'bg-jewelry-black',
      textColor: 'text-white',
      buttonColor: 'btn-jewelry'
    },
    {
      id: 'houses',
      title: 'Modern Dwellings',
      subtitle: 'Architectural Innovation',
      description: 'Contemporary living solutions featuring sustainable design, premium materials, and cutting-edge functionality.',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&h=400&fit=crop',
      icon: Home,
      link: '/properties',
      bgColor: 'bg-house-black',
      textColor: 'text-white',
      buttonColor: 'btn-house'
    }
  ];

  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-20 animate-fade-scale">
          <h2 className="text-4xl lg:text-6xl luxury-heading text-old-money-primary mb-8">
            Three Worlds of
            <span className="block italic text-old-money-secondary mt-2">
              Distinction
            </span>
          </h2>
          <p className="text-xl text-old-money-secondary max-w-3xl mx-auto body-text font-light leading-relaxed">
            Discover carefully curated collections across three distinct categories, each representing the pinnacle of quality and craftsmanship.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {categories.map((category, index) => {
            const IconComponent = category.icon;
            return (
              <Card 
                key={category.id} 
                className={`overflow-hidden hover:shadow-2xl transition-all duration-500 group border-0 ${category.bgColor} animate-slide-up`}
                style={{ animationDelay: `${index * 200}ms` }}
              >
                <div className="relative h-80 overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                  <div className="absolute top-6 left-6">
                    <IconComponent className={`w-8 h-8 ${category.textColor}`} />
                  </div>
                </div>
                
                <CardContent className="p-8">
                  <h3 className={`text-2xl luxury-heading mb-3 ${category.textColor}`}>
                    {category.title}
                  </h3>
                  <p className={`text-lg font-medium mb-4 ${category.textColor} opacity-80 body-text`}>
                    {category.subtitle}
                  </p>
                  <p className={`mb-8 ${category.textColor} opacity-70 leading-relaxed body-text`}>
                    {category.description}
                  </p>
                  <Button 
                    asChild
                    className={`w-full ${category.buttonColor} font-medium py-3 tracking-wide transition-all duration-300`}
                  >
                    <Link to={category.link}>
                      Explore {category.title}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategoryShowcase;
