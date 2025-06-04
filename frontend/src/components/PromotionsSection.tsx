
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Percent, Gift, Star, ArrowRight } from 'lucide-react';

interface Promotion {
  id: string;
  title: string;
  description: string;
  discount: string;
  category: string;
  validUntil: string;
  image: string;
  type: 'flash' | 'seasonal' | 'category' | 'featured';
}

const PromotionsSection = () => {
  const promotions: Promotion[] = [
    {
      id: 'PROMO-001',
      title: 'Flash Sale: Fresh Groceries',
      description: 'Get 30% off on all fresh fruits and vegetables',
      discount: '30%',
      category: 'Groceries',
      validUntil: '2024-06-10',
      image: '/placeholder.svg',
      type: 'flash'
    },
    {
      id: 'PROMO-002',
      title: 'Luxury Jewelry Collection',
      description: 'Exclusive 20% discount on diamond jewelry',
      discount: '20%',
      category: 'Jewelry',
      validUntil: '2024-06-15',
      image: '/placeholder.svg',
      type: 'category'
    },
    {
      id: 'PROMO-003',
      title: 'Future Living Sale',
      description: 'Save $10,000 on premium capsule houses',
      discount: '$10K',
      category: 'Real Estate',
      validUntil: '2024-06-20',
      image: '/placeholder.svg',
      type: 'featured'
    }
  ];

  const getPromotionIcon = (type: string) => {
    switch (type) {
      case 'flash':
        return <Clock className="w-4 h-4" />;
      case 'seasonal':
        return <Star className="w-4 h-4" />;
      case 'category':
        return <Percent className="w-4 h-4" />;
      case 'featured':
        return <Gift className="w-4 h-4" />;
      default:
        return <Percent className="w-4 h-4" />;
    }
  };

  const getPromotionColor = (type: string) => {
    switch (type) {
      case 'flash':
        return 'bg-red-100 text-red-800';
      case 'seasonal':
        return 'bg-purple-100 text-purple-800';
      case 'category':
        return 'bg-blue-100 text-blue-800';
      case 'featured':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <section className="py-16 bg-gradient-to-br from-orange-50 to-red-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Special Offers & Promotions
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Don't miss out on our exclusive deals and limited-time offers
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {promotions.map((promo) => (
            <Card key={promo.id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
              <div className="relative">
                <img 
                  src={promo.image} 
                  alt={promo.title}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-4 left-4">
                  <Badge className={`${getPromotionColor(promo.type)} flex items-center gap-1`}>
                    {getPromotionIcon(promo.type)}
                    {promo.type.charAt(0).toUpperCase() + promo.type.slice(1)}
                  </Badge>
                </div>
                <div className="absolute top-4 right-4">
                  <div className="bg-red-500 text-white px-3 py-1 rounded-full font-bold text-lg">
                    {promo.discount} OFF
                  </div>
                </div>
              </div>
              
              <CardContent className="p-6">
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{promo.title}</h3>
                  <p className="text-gray-600 mb-3">{promo.description}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Clock className="w-4 h-4" />
                    Valid until: {promo.validUntil}
                  </div>
                </div>
                
                <Button className="w-full group/btn">
                  Shop Now
                  <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button variant="outline" size="lg" className="px-8">
            View All Promotions
          </Button>
        </div>
      </div>
    </section>
  );
};

export default PromotionsSection;
