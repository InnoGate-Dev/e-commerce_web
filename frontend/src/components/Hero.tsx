
import React from 'react';
import { Button } from '@/components/ui/button';
import { Search, MapPin, Clock, Star, Truck } from 'lucide-react';

const Hero = () => {
  return (
    <section className="relative bg-gradient-to-br from-blue-50 via-white to-purple-50 overflow-hidden">
      <div className="container mx-auto px-4 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className="space-y-8">
            <div>
              <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold text-gray-900 leading-tight">
                Your favorite
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> food</span>
                <br />delivered fast
              </h1>
              <p className="text-xl text-gray-600 mt-6 leading-relaxed">
                Order from the best restaurants and get fresh food delivered to your doorstep in 30 minutes or less.
              </p>
            </div>

            {/* Search bar */}
            <div className="bg-white rounded-2xl shadow-xl p-3 border border-gray-100">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 flex items-center gap-3 px-4">
                  <MapPin className="w-5 h-5 text-blue-500" />
                  <input
                    type="text"
                    placeholder="Enter your delivery address"
                    className="flex-1 bg-transparent border-0 focus:outline-none text-gray-700 placeholder-gray-400 text-lg"
                  />
                </div>
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg">
                  <Search className="w-5 h-5 mr-2" />
                  Find Food
                </Button>
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-8 pt-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-green-100 rounded-full">
                  <Clock className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <span className="text-gray-900 font-semibold">Fast Delivery</span>
                  <p className="text-gray-600 text-sm">30 min or less</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-2 bg-yellow-100 rounded-full">
                  <Star className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <span className="text-gray-900 font-semibold">4.8 Rating</span>
                  <p className="text-gray-600 text-sm">2000+ restaurants</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right content - Hero image */}
          <div className="relative">
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=600&h=400&fit=crop&crop=center"
                alt="Delicious food delivery"
                className="w-full h-auto rounded-3xl shadow-2xl"
              />
              
              {/* Floating delivery info */}
              <div className="absolute top-6 right-6 bg-white rounded-2xl shadow-lg p-4 animate-bounce">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-semibold text-gray-900">Fast Delivery</span>
                </div>
                <p className="text-xs text-gray-600 mt-1">25-30 min</p>
              </div>

              {/* Floating rating */}
              <div className="absolute bottom-6 left-6 bg-white rounded-2xl shadow-lg p-4">
                <div className="flex items-center gap-1">
                  <span className="text-yellow-400 text-lg">★★★★★</span>
                </div>
                <p className="text-xs text-gray-600 mt-1">4.8 Rating (2.5k reviews)</p>
              </div>

              {/* Floating delivery truck */}
              <div className="absolute top-1/2 left-6 bg-blue-600 text-white rounded-2xl shadow-lg p-3">
                <Truck className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
