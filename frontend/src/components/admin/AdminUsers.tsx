import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const AdminUsers = () => {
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
};

export default AdminUsers;
