import React from 'react';
import { Users, Store, Package, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const AdminOverview = () => {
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
          <CardContent>
            <h4 className="text-lg font-bold mb-4">Recent Seller Applications</h4>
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
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    seller.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {seller.status}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h4 className="text-lg font-bold mb-4">Platform Metrics</h4>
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
};

export default AdminOverview;
