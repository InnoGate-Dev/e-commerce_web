import React from 'react';
import { Save } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface CustomerProfileProps {
  handleProfileUpdate: () => void;
}

const CustomerProfile: React.FC<CustomerProfileProps> = ({ handleProfileUpdate }) => {
  return (
    <div className="max-w-4xl animate-fade-in">
      <h2 className="text-3xl font-bold text-gray-900 mb-8">Profile Settings</h2>
      <Card className="bg-white/80 backdrop-blur-sm border border-gray-100/50">
        <CardContent className="p-8">
          <form className="space-y-8">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="firstName" className="text-sm font-medium text-gray-700">First Name</Label>
                <Input id="firstName" defaultValue="John" className="mt-2 h-12" />
              </div>
              <div>
                <Label htmlFor="lastName" className="text-sm font-medium text-gray-700">Last Name</Label>
                <Input id="lastName" defaultValue="Doe" className="mt-2 h-12" />
              </div>
            </div>

            <div>
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</Label>
              <Input id="email" type="email" defaultValue="john.doe@example.com" className="mt-2 h-12" />
            </div>

            <div>
              <Label htmlFor="phone" className="text-sm font-medium text-gray-700">Phone Number</Label>
              <Input id="phone" defaultValue="+1 (555) 123-4567" className="mt-2 h-12" />
            </div>

            <div>
              <Label htmlFor="birthdate" className="text-sm font-medium text-gray-700">Date of Birth</Label>
              <Input id="birthdate" type="date" defaultValue="1990-01-01" className="mt-2 h-12" />
            </div>

            <div className="flex gap-4 pt-6">
              <Button
                type="button"
                onClick={handleProfileUpdate}
                className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white h-12 px-8"
              >
                <Save className="w-4 h-4 mr-2" />
                Update Profile
              </Button>
              <Button variant="outline" className="h-12 px-8">Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerProfile;
