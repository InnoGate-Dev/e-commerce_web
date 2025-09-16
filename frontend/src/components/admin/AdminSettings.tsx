import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const AdminSettings = () => {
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
};

export default AdminSettings;
