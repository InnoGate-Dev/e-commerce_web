
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Mail, Gift } from 'lucide-react';

const ModernNewsletter = () => {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle newsletter signup
    console.log('Newsletter signup:', email);
    setEmail('');
  };

  return (
    <section className="py-20 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center animate-fade-scale">
          <div className="bg-white bg-opacity-10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8">
            <Gift className="w-10 h-10 text-white" />
          </div>
          
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            Stay in the Loop
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Get exclusive access to new arrivals, special offers, and insider tips across all our collections.
          </p>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 max-w-2xl mx-auto shadow-2xl">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                />
              </div>
              <Button 
                type="submit"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg"
              >
                Subscribe
              </Button>
            </div>
            <p className="text-gray-500 text-sm mt-4">
              Join 50,000+ subscribers. Unsubscribe anytime. No spam, just great deals.
            </p>
          </form>

          <div className="grid sm:grid-cols-3 gap-6 mt-12 text-center">
            <div className="text-white">
              <div className="text-2xl font-bold">15% OFF</div>
              <div className="text-blue-200 text-sm">First grocery order</div>
            </div>
            <div className="text-white">
              <div className="text-2xl font-bold">FREE</div>
              <div className="text-blue-200 text-sm">Jewelry authentication</div>
            </div>
            <div className="text-white">
              <div className="text-2xl font-bold">$1K OFF</div>
              <div className="text-blue-200 text-sm">Capsule house deposit</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ModernNewsletter;
