import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const AdminAnalytics = () => {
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
};

export default AdminAnalytics;
