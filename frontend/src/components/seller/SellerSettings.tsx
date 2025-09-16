import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const SellerSettings: React.FC = () => {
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
};

export default SellerSettings;
