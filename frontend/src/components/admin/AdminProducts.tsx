import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const AdminProducts = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-gray-900">Product Management</h3>
        <Button>Add Featured Product</Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[
              { name: 'Organic Apples', seller: 'Fresh Market Co.', category: 'Groceries', price: '$5.99', status: 'Active' },
              { name: 'Diamond Ring', seller: 'Diamond Jewelers', category: 'Jewelry', price: '$2,499', status: 'Active' },
              { name: 'Smart Watch', seller: 'Tech Solutions', category: 'Electronics', price: '$299', status: 'Under Review' }
            ].map((product, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-gray-600">{product.seller} • {product.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-medium">{product.price}</p>
                  <Badge className={product.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                    {product.status}
                  </Badge>
                  <Button size="sm" variant="outline">Review</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminProducts;
