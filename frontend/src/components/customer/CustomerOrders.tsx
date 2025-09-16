import React from 'react';
import { Star, Eye, Download } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Order {
  id: string;
  date: string;
  restaurant: string;
  items: string;
  amount: string;
  status: string;
  rating: number | null;
}

interface CustomerOrdersProps {
  recentOrders: Order[];
}

const CustomerOrders: React.FC<CustomerOrdersProps> = ({ recentOrders }) => {
  return (
    <div className="space-y-8 animate-fade-in">
      <h2 className="text-3xl font-bold text-gray-900">Order History</h2>
      <div className="space-y-6">
        {recentOrders.map((order, index) => (
          <Card key={index} className="hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm border border-gray-100/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-2">
                    <h3 className="font-semibold text-gray-900">{order.id}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'In Transit' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-gray-600">{order.restaurant}</p>
                  <p className="text-sm text-gray-500">{order.items}</p>
                  <p className="text-sm text-gray-500">{order.date}</p>
                  {order.rating && (
                    <div className="flex items-center mt-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < order.rating! ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                      ))}
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-gray-900 mb-2">{order.amount}</p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4" />
                    </Button>
                    {order.status === 'Delivered' && !order.rating && (
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                        Rate Order
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CustomerOrders;
