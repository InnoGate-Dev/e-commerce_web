
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Gift } from 'lucide-react';

const Newsletter = () => {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Newsletter signup:', email);
    setEmail('');
  };

  return (
    <section className="py-16 bg-gradient-to-r from-red-500 to-red-600">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-8">
            <div className="flex justify-center mb-6">
              <div className="bg-white bg-opacity-20 rounded-full p-4">
                <Gift className="w-12 h-12 text-white" />
              </div>
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              Get Exclusive Deals & Offers
            </h2>
            <p className="text-xl text-red-100 max-w-2xl mx-auto leading-relaxed">
              Subscribe to our newsletter and get 20% off on your first order plus exclusive deals from your favorite restaurants
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto mb-6">
            <Input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 bg-white border-0 text-gray-900 placeholder-gray-500 py-3"
            />
            <Button type="submit" className="bg-white text-red-500 hover:bg-gray-100 whitespace-nowrap py-3 px-6 font-semibold">
              <Mail className="w-4 h-4 mr-2" />
              Subscribe
            </Button>
          </form>

          <div className="flex items-center justify-center gap-6 text-red-100 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <span>No spam, only great deals</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <span>Unsubscribe anytime</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
