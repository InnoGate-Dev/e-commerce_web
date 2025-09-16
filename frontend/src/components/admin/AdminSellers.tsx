import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const AdminSellers = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-gray-900">Seller Management</h3>
        <Button>Invite Seller</Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[
              { name: 'Fresh Market Co.', products: 45, revenue: '$12,450', status: 'Approved', rating: 4.8 },
              { name: 'Diamond Jewelers', products: 23, revenue: '$89,250', status: 'Approved', rating: 4.9 },
              { name: 'Tech Solutions', products: 67, revenue: '$34,120', status: 'Pending', rating: 4.6 }
            ].map((seller, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{seller.name}</p>
                  <p className="text-sm text-gray-600">{seller.products} products • Rating: {seller.rating}/5</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-medium">{seller.revenue}</p>
                    <p className="text-sm text-gray-600">Revenue</p>
                  </div>
                  <Badge className={seller.status === 'Approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                    {seller.status}
                  </Badge>
                  <Button size="sm" variant="outline">View Details</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminSellers;
