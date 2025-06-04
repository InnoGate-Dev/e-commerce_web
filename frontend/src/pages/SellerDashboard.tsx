
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Package, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  Eye, 
  Edit, 
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  BarChart3,
  ShoppingBag,
  Tag,
  Settings
} from 'lucide-react';
import DashboardItemReader from '@/components/DashboardItemReader';
import SellerPromotionManager from '@/components/SellerPromotionManager';

const SellerDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Mock data
  const dashboardStats = {
    totalProducts: 45,
    totalOrders: 128,
    revenue: 12450,
    growth: 15.3
  };

  const orders = [
    {
      id: 'ORD-001',
      customer: {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '+1 234 567 8900',
        address: '123 Main St, City, State 12345'
      },
      items: [
        { name: 'Organic Apples', quantity: 2, price: 5.99 },
        { name: 'Fresh Bread', quantity: 1, price: 3.50 }
      ],
      total: 15.48,
      status: 'pending',
      date: '2024-01-15',
      notes: 'Please deliver after 3 PM'
    },
    {
      id: 'ORD-002',
      customer: {
        name: 'Jane Smith',
        email: 'jane@example.com',
        phone: '+1 234 567 8901',
        address: '456 Oak Ave, City, State 12345'
      },
      items: [
        { name: 'Diamond Ring', quantity: 1, price: 2499.99 }
      ],
      total: 2499.99,
      status: 'processing',
      date: '2024-01-14',
      notes: 'Gift wrapping requested'
    }
  ];

  const products = [
    {
      id: 'PROD-001',
      title: 'Organic Apples',
      description: 'Fresh organic apples from local farms',
      status: 'active' as const,
      type: 'product' as const,
      createdAt: '2024-01-10'
    },
    {
      id: 'PROD-002', 
      title: 'Diamond Ring',
      description: 'Luxury diamond engagement ring',
      status: 'active' as const,
      type: 'product' as const,
      createdAt: '2024-01-08'
    }
  ];

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'processing':
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case 'shipped':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'delivered':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-green-100 text-green-800';
      case 'delivered':
        return 'bg-green-200 text-green-900';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStatusUpdate = (orderId, newStatus) => {
    console.log(`Updating order ${orderId} to status: ${newStatus}`);
    // Here you would update the order status
  };

  const handleViewOrder = (orderId) => {
    const order = orders.find(o => o.id === orderId);
    setSelectedOrder(order);
  };

  const handleProductView = (id) => {
    console.log('Viewing product:', id);
  };

  const handleProductEdit = (id) => {
    console.log('Editing product:', id);
  };

  const handleProductDelete = (id) => {
    console.log('Deleting product:', id);
  };

  const handleAddProduct = () => {
    console.log('Adding new product');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Products</p>
                      <p className="text-3xl font-bold">{dashboardStats.totalProducts}</p>
                    </div>
                    <Package className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Orders</p>
                      <p className="text-3xl font-bold">{dashboardStats.totalOrders}</p>
                    </div>
                    <ShoppingCart className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Revenue</p>
                      <p className="text-3xl font-bold">${dashboardStats.revenue.toLocaleString()}</p>
                    </div>
                    <DollarSign className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Growth</p>
                      <p className="text-3xl font-bold">+{dashboardStats.growth}%</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {orders.slice(0, 3).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(order.status)}
                          <div>
                            <p className="font-medium">{order.id}</p>
                            <p className="text-sm text-gray-600">{order.customer.name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${order.total}</p>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button className="w-full justify-start" variant="outline">
                      <Plus className="w-4 h-4 mr-2" />
                      Add New Product
                    </Button>
                    <Button className="w-full justify-start" variant="outline">
                      <Eye className="w-4 h-4 mr-2" />
                      View All Orders
                    </Button>
                    <Button className="w-full justify-start" variant="outline">
                      <Edit className="w-4 h-4 mr-2" />
                      Update Inventory
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      case 'orders':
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
      case 'products':
        return (
          <DashboardItemReader
            items={products}
            type="products"
            onView={handleProductView}
            onEdit={handleProductEdit}
            onDelete={handleProductDelete}
            onAdd={handleAddProduct}
          />
        );
      case 'promotions':
        return <SellerPromotionManager />;
      case 'analytics':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h3>
            
            {/* Revenue Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Monthly Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">$12,450</div>
                  <p className="text-sm text-gray-600">+15.3% from last month</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Orders This Month</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">128</div>
                  <p className="text-sm text-gray-600">+8.2% from last month</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Average Order Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600">$97.27</div>
                  <p className="text-sm text-gray-600">+6.1% from last month</p>
                </CardContent>
              </Card>
            </div>

            {/* Product Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Products</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: 'Organic Apples', sales: 245, revenue: '$1,225' },
                    { name: 'Diamond Ring', sales: 12, revenue: '$29,999' },
                    { name: 'Fresh Bread', sales: 189, revenue: '$661' }
                  ].map((product, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-gray-600">{product.sales} units sold</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">{product.revenue}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Customer Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Customer Insights</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Total Customers</span>
                      <span className="font-bold">1,234</span>
                    </div>
                    <div className="flex justify-between">
                      <span>New Customers (This Month)</span>
                      <span className="font-bold">89</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Returning Customers</span>
                      <span className="font-bold">67%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Sales Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Peak Sales Day</span>
                      <span className="font-bold">Saturday</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Best Selling Category</span>
                      <span className="font-bold">Groceries</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Conversion Rate</span>
                      <span className="font-bold">3.2%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      case 'settings':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-gray-900">Account Settings</h3>
            
            {/* Store Information */}
            <Card>
              <CardHeader>
                <CardTitle>Store Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Store Name</label>
                    <input 
                      type="text" 
                      className="w-full border rounded-lg px-3 py-2" 
                      defaultValue="My Amazing Store"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Store Email</label>
                    <input 
                      type="email" 
                      className="w-full border rounded-lg px-3 py-2" 
                      defaultValue="store@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Phone Number</label>
                    <input 
                      type="tel" 
                      className="w-full border rounded-lg px-3 py-2" 
                      defaultValue="+1 234 567 8900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Business Type</label>
                    <select className="w-full border rounded-lg px-3 py-2">
                      <option>Retail</option>
                      <option>Wholesale</option>
                      <option>Services</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Store Description</label>
                  <textarea 
                    className="w-full border rounded-lg px-3 py-2" 
                    rows={3}
                    defaultValue="We provide high-quality products with excellent customer service."
                  />
                </div>
                <Button>Update Store Information</Button>
              </CardContent>
            </Card>

            {/* Payment Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Payment & Banking</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Bank Account</label>
                    <input 
                      type="text" 
                      className="w-full border rounded-lg px-3 py-2" 
                      placeholder="**** **** **** 1234"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Tax ID</label>
                    <input 
                      type="text" 
                      className="w-full border rounded-lg px-3 py-2" 
                      placeholder="Enter your tax ID"
                    />
                  </div>
                </div>
                <Button variant="outline">Update Payment Information</Button>
              </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Email notifications for new orders</span>
                    <input type="checkbox" defaultChecked className="toggle" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>SMS notifications for urgent updates</span>
                    <input type="checkbox" className="toggle" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Weekly sales reports</span>
                    <input type="checkbox" defaultChecked className="toggle" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Marketing and promotional emails</span>
                    <input type="checkbox" className="toggle" />
                  </div>
                </div>
                <Button variant="outline">Save Preferences</Button>
              </CardContent>
            </Card>
          </div>
        );
      default:
        return (
          <div>
            <h3 className="text-lg font-medium">Welcome</h3>
            <p>Select an option from the sidebar.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-lg">
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800">Seller Dashboard</h2>
          </div>
          <nav className="mt-6">
            <div className="px-6 space-y-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'overview' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <BarChart3 className="inline w-5 h-5 mr-3" />
                Overview
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'orders' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <ShoppingBag className="inline w-5 h-5 mr-3" />
                Orders
              </button>
              <button
                onClick={() => setActiveTab('products')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'products' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Package className="inline w-5 h-5 mr-3" />
                Products
              </button>
              <button
                onClick={() => setActiveTab('promotions')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'promotions' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Tag className="inline w-5 h-5 mr-3" />
                Promotions
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'analytics' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <TrendingUp className="inline w-5 h-5 mr-3" />
                Analytics
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'settings' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Settings className="inline w-5 h-5 mr-3" />
                Settings
              </button>
            </div>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
