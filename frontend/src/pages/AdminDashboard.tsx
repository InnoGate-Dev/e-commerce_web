
import React, { useState } from 'react';
import { BarChart3, Users, Store, Package, ShoppingCart, Tag, TrendingUp, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import AdminPromotionManager from '@/components/AdminPromotionManager';

interface NavItem {
  label: string;
  icon: React.ComponentType<any>;
  key: string;
}

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const navItems: NavItem[] = [
    { label: 'Overview', icon: BarChart3, key: 'overview' },
    { label: 'Users', icon: Users, key: 'users' },
    { label: 'Sellers', icon: Store, key: 'sellers' },
    { label: 'Products', icon: Package, key: 'products' },
    { label: 'Orders', icon: ShoppingCart, key: 'orders' },
    { label: 'Promotions & Ads', icon: Tag, key: 'promotions' },
    { label: 'Analytics', icon: TrendingUp, key: 'analytics' },
    { label: 'Settings', icon: Settings, key: 'settings' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-gray-900">Admin Overview</h3>
            
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Users</p>
                      <p className="text-3xl font-bold">12,543</p>
                    </div>
                    <Users className="w-8 h-8 text-blue-600" />
                  </div>
                  <p className="text-sm text-green-600 mt-2">+12% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Active Sellers</p>
                      <p className="text-3xl font-bold">1,234</p>
                    </div>
                    <Store className="w-8 h-8 text-green-600" />
                  </div>
                  <p className="text-sm text-green-600 mt-2">+8% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Products</p>
                      <p className="text-3xl font-bold">45,678</p>
                    </div>
                    <Package className="w-8 h-8 text-purple-600" />
                  </div>
                  <p className="text-sm text-green-600 mt-2">+15% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                      <p className="text-3xl font-bold">$567K</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-orange-600" />
                  </div>
                  <p className="text-sm text-green-600 mt-2">+22% from last month</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Seller Applications</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { name: 'Fresh Market Co.', status: 'pending', date: '2024-01-15' },
                      { name: 'Diamond Jewelers', status: 'approved', date: '2024-01-14' },
                      { name: 'Tech Solutions', status: 'pending', date: '2024-01-13' }
                    ].map((seller, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{seller.name}</p>
                          <p className="text-sm text-gray-600">{seller.date}</p>
                        </div>
                        <Badge className={seller.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                          {seller.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Platform Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Daily Active Users</span>
                      <span className="font-bold">8,432</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Orders Today</span>
                      <span className="font-bold">1,267</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Revenue Today</span>
                      <span className="font-bold">$23,456</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Promotions</span>
                      <span className="font-bold">34</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      case 'users':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-900">User Management</h3>
              <Button>Add New User</Button>
            </div>
            
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {[
                    { name: 'John Doe', email: 'john@example.com', role: 'Customer', status: 'Active', joined: '2024-01-10' },
                    { name: 'Jane Smith', email: 'jane@example.com', role: 'Seller', status: 'Active', joined: '2024-01-08' },
                    { name: 'Bob Wilson', email: 'bob@example.com', role: 'Customer', status: 'Suspended', joined: '2024-01-05' }
                  ].map((user, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-gray-600">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge>{user.role}</Badge>
                        <Badge className={user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                          {user.status}
                        </Badge>
                        <p className="text-sm text-gray-600">{user.joined}</p>
                        <Button size="sm" variant="outline">Manage</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case 'sellers':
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
      case 'products':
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
      case 'orders':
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
      case 'promotions':
        return <AdminPromotionManager />;
      case 'analytics':
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-gray-900">Platform Analytics</h3>
            
            {/* Revenue Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Total Platform Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">$567,890</div>
                  <p className="text-sm text-gray-600">+22.5% from last month</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Commission Earned</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">$28,395</div>
                  <p className="text-sm text-gray-600">5% platform fee</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Transaction Volume</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600">12,543</div>
                  <p className="text-sm text-gray-600">+18.3% from last month</p>
                </CardContent>
              </Card>
            </div>

            {/* Platform Performance */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Top Performing Categories</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { category: 'Electronics', sales: '$234,567', growth: '+15%' },
                      { category: 'Fashion', sales: '$198,432', growth: '+12%' },
                      { category: 'Groceries', sales: '$156,789', growth: '+8%' }
                    ].map((cat, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="font-medium">{cat.category}</span>
                        <div className="text-right">
                          <p className="font-bold">{cat.sales}</p>
                          <p className="text-sm text-green-600">{cat.growth}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>User Engagement</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Average Session Duration</span>
                      <span className="font-bold">8m 32s</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Page Views per Session</span>
                      <span className="font-bold">4.2</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Bounce Rate</span>
                      <span className="font-bold">23.5%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Conversion Rate</span>
                      <span className="font-bold">3.8%</span>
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
            <h3 className="text-2xl font-bold text-gray-900">Platform Settings</h3>
            
            {/* General Settings */}
            <Card>
              <CardHeader>
                <CardTitle>General Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Platform Name</label>
                    <input 
                      type="text" 
                      className="w-full border rounded-lg px-3 py-2" 
                      defaultValue="Marketplace Platform"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Commission Rate (%)</label>
                    <input 
                      type="number" 
                      className="w-full border rounded-lg px-3 py-2" 
                      defaultValue="5"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Support Email</label>
                    <input 
                      type="email" 
                      className="w-full border rounded-lg px-3 py-2" 
                      defaultValue="support@platform.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Currency</label>
                    <select className="w-full border rounded-lg px-3 py-2">
                      <option>USD ($)</option>
                      <option>EUR (€)</option>
                      <option>GBP (£)</option>
                    </select>
                  </div>
                </div>
                <Button>Save General Settings</Button>
              </CardContent>
            </Card>

            {/* Security Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Security & Privacy</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Require two-factor authentication for admins</span>
                    <input type="checkbox" defaultChecked className="toggle" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Enable automatic security updates</span>
                    <input type="checkbox" defaultChecked className="toggle" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Log all admin actions</span>
                    <input type="checkbox" defaultChecked className="toggle" />
                  </div>
                </div>
                <Button variant="outline">Update Security Settings</Button>
              </CardContent>
            </Card>

            {/* Payment Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Enable Stripe payments</span>
                    <input type="checkbox" defaultChecked className="toggle" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Enable PayPal payments</span>
                    <input type="checkbox" defaultChecked className="toggle" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Allow cryptocurrency payments</span>
                    <input type="checkbox" className="toggle" />
                  </div>
                </div>
                <Button variant="outline">Update Payment Settings</Button>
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
            <h2 className="text-2xl font-bold text-gray-800">Admin Dashboard</h2>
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
                onClick={() => setActiveTab('users')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'users' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Users className="inline w-5 h-5 mr-3" />
                Users
              </button>
              <button
                onClick={() => setActiveTab('sellers')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'sellers' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Store className="inline w-5 h-5 mr-3" />
                Sellers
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
                onClick={() => setActiveTab('orders')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'orders' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <ShoppingCart className="inline w-5 h-5 mr-3" />
                Orders
              </button>
              <button
                onClick={() => setActiveTab('promotions')}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'promotions' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Tag className="inline w-5 h-5 mr-3" />
                Promotions & Ads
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

export default AdminDashboard;
