import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Eye
} from 'lucide-react';

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface Customer {
  name: string;
  email: string;
  phone: string;
  address: string;
}

interface Order {
  id: string;
  customer: Customer;
  items: OrderItem[];
  total: number;
  status: string;
  date: string;
  notes?: string;
}

interface SellerOrdersProps {
  orders: Order[];
  selectedOrder: Order | null;
  getStatusIcon: (status: string) => JSX.Element;
  getStatusColor: (status: string) => string;
  handleViewOrder: (orderId: string) => void;
  handleStatusUpdate: (orderId: string, newStatus: string) => void;
  setSelectedOrder: (order: Order | null) => void;
}

const SellerOrders: React.FC<SellerOrdersProps> = ({
  orders,
  selectedOrder,
  getStatusIcon,
  getStatusColor,
  handleViewOrder,
  handleStatusUpdate,
  setSelectedOrder
}) => {
  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {orders.map((order) => (
          <Card key={order.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {getStatusIcon(order.status)}
                  <div>
                    <h3 className="font-semibold text-lg">{order.id}</h3>
                    <p className="text-gray-600">{order.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={getStatusColor(order.status)}>
                    {order.status}
                  </Badge>
                  <Button
                    size="sm"
                    onClick={() => handleViewOrder(order.id)}
                    variant="outline"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Customer Details
                  </h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>{order.customer.name}</p>
                    <p className="flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {order.customer.email}
                    </p>
                    <p className="flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {order.customer.phone}
                    </p>
                    <p className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {order.customer.address}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Order Items</h4>
                  <div className="space-y-1">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>{item.name} x{item.quantity}</span>
                        <span>${item.price}</span>
                      </div>
                    ))}
                    <div className="border-t pt-1 mt-2">
                      <div className="flex justify-between font-medium">
                        <span>Total</span>
                        <span>${order.total}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {order.notes && (
                <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <strong>Note:</strong> {order.notes}
                  </p>
                </div>
              )}

              <div className="mt-4 flex gap-2">
                <select
                  className="border rounded px-3 py-1 text-sm"
                  value={order.status}
                  onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <Button size="sm" variant="outline">
                  Update Status
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedOrder && (
        <Card className="mt-6 border-blue-200">
          <CardHeader className="bg-blue-50">
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Order Details - {selectedOrder.id}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Customer Information
                </h4>
                <div className="space-y-2 text-sm">
                  <p><strong>Name:</strong> {selectedOrder.customer.name}</p>
                  <p><strong>Email:</strong> {selectedOrder.customer.email}</p>
                  <p><strong>Phone:</strong> {selectedOrder.customer.phone}</p>
                  <p><strong>Address:</strong> {selectedOrder.customer.address}</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Order Information
                </h4>
                <div className="space-y-2 text-sm">
                  <p><strong>Order ID:</strong> {selectedOrder.id}</p>
                  <p><strong>Date:</strong> {selectedOrder.date}</p>
                  <p><strong>Status:</strong>
                    <Badge className={`ml-2 ${getStatusColor(selectedOrder.status)}`}>
                      {selectedOrder.status}
                    </Badge>
                  </p>
                  <p><strong>Total:</strong> ${selectedOrder.total}</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Items Ordered</h4>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="flex justify-between text-sm border-b pb-1">
                      <span>{item.name}</span>
                      <span>{item.quantity} x ${item.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {selectedOrder.notes && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <h5 className="font-medium mb-1">Special Notes:</h5>
                <p className="text-sm text-gray-700">{selectedOrder.notes}</p>
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <Button onClick={() => setSelectedOrder(null)} variant="outline">
                Close Details
              </Button>
              <Button>
                Update Order
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SellerOrders;
