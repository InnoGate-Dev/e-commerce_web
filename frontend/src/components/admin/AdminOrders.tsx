import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const AdminOrders = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-gray-900">Order Management</h3>
        <Button variant="outline">Export Orders</Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[
              { id: 'ORD-001', customer: 'John Doe', total: '$15.48', status: 'Delivered', date: '2024-01-15' },
              { id: 'ORD-002', customer: 'Jane Smith', total: '$2,499.99', status: 'Processing', date: '2024-01-14' },
              { id: 'ORD-003', customer: 'Bob Wilson', total: '$299.00', status: 'Shipped', date: '2024-01-13' }
            ].map((order, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{order.id}</p>
                  <p className="text-sm text-gray-600">{order.customer} • {order.date}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-medium">{order.total}</p>
                  <Badge className={
                    order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                    order.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }>
                    {order.status}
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

export default AdminOrders;
