
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Truck, Clock, Shield, Star, Headphones, CreditCard } from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: <Truck className="w-8 h-8 text-red-500" />,
      title: 'Fast Delivery',
      description: 'Get your food delivered hot and fresh within 30 minutes'
    },
    {
      icon: <Clock className="w-8 h-8 text-blue-500" />,
      title: 'Real-time Tracking',
      description: 'Track your order live from kitchen to your doorstep'
    },
    {
      icon: <Shield className="w-8 h-8 text-green-500" />,
      title: 'Safe & Secure',
      description: 'Your payments and data are protected with bank-level security'
    },
    {
      icon: <Star className="w-8 h-8 text-yellow-500" />,
      title: 'Quality Guaranteed',
      description: 'Only partnered with top-rated restaurants and verified sellers'
    },
    {
      icon: <Headphones className="w-8 h-8 text-purple-500" />,
      title: '24/7 Support',
      description: 'Round-the-clock customer support for any assistance you need'
    },
    {
      icon: <CreditCard className="w-8 h-8 text-indigo-500" />,
      title: 'Easy Payments',
      description: 'Multiple payment options including cards, wallets, and cash on delivery'
    }
  ];

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Why Choose FoodieHub?
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            We're committed to delivering the best food experience with unmatched service quality
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="text-center border-0 shadow-md hover:shadow-lg transition-shadow duration-300 bg-white">
              <CardContent className="p-8">
                <div className="flex justify-center mb-6">
                  <div className="p-4 bg-gray-50 rounded-full">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
