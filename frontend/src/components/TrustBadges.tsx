
import React from 'react';
import { Shield, Truck, Heart, Star } from 'lucide-react';

const TrustBadges = () => {
  const badges = [
    {
      icon: Shield,
      title: 'Secure Shopping',
      description: '256-bit SSL encryption and secure payment processing'
    },
    {
      icon: Truck,
      title: 'Fast Delivery',
      description: 'Same-day delivery for groceries, white-glove for luxury items'
    },
    {
      icon: Heart,
      title: 'Customer Care',
      description: '24/7 support and 30-day satisfaction guarantee'
    },
    {
      icon: Star,
      title: 'Premium Quality',
      description: 'Curated selection with quality assurance on every item'
    }
  ];

  return (
    <section className="py-16 bg-white border-t border-gray-100">
      <div className="container mx-auto px-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {badges.map((badge, index) => {
            const IconComponent = badge.icon;
            return (
              <div 
                key={index} 
                className="text-center group animate-fade-scale"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-100 transition-colors duration-300">
                  <IconComponent className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-lg text-gray-900 mb-2">{badge.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TrustBadges;
