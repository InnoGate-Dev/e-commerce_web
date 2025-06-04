
import React from 'react';
import { Button } from '@/components/ui/button';
import { Search, ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

const ModernHero = () => {
  return (
    <section className="relative min-h-screen bg-old-money-cream overflow-hidden">
      {/* Subtle Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-32 h-32 bg-gray-200 rounded-full opacity-5"></div>
        <div className="absolute bottom-20 right-10 w-48 h-48 bg-gray-300 rounded-full opacity-5"></div>
        <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-gray-200 rounded-full opacity-5"></div>
      </div>

      <div className="relative container mx-auto px-4 py-20 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Hero Content */}
          <div className="text-center lg:text-left animate-fade-scale">
            <div className="flex items-center justify-center lg:justify-start gap-2 mb-8">
              <div className="flex -space-x-1">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className="w-5 h-5 text-amber-500 fill-amber-500" />
                ))}
              </div>
              <span className="text-old-money-secondary text-sm font-medium tracking-wide">Trusted by distinguished clientele</span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl luxury-heading text-old-money-primary mb-8 leading-tight">
              Curated
              <span className="block italic text-old-money-secondary">
                Excellence
              </span>
            </h1>
            
            <p className="text-xl text-old-money-secondary mb-10 max-w-2xl body-text font-light leading-relaxed">
              From the finest organic provisions to exquisite handcrafted jewelry and innovative living spaces—discover a world where quality meets distinction.
            </p>

            {/* Elegant Search Bar */}
            <div className="bg-white rounded-none shadow-sm border border-gray-200 p-6 mb-10 max-w-2xl mx-auto lg:mx-0">
              <div className="flex items-center gap-4">
                <Search className="w-6 h-6 text-old-money-muted" />
                <input
                  type="text"
                  placeholder="Search curated collections..."
                  className="flex-1 text-lg border-0 focus:outline-none text-old-money-primary body-text"
                />
                <Button className="bg-old-money-charcoal hover:bg-gray-800 text-white px-8 py-3 font-medium tracking-wide">
                  Search
                </Button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button 
                asChild
                className="bg-old-money-charcoal hover:bg-gray-800 text-white px-10 py-4 text-lg font-medium tracking-wide"
              >
                <Link to="/groceries">
                  <ShoppingBag className="w-5 h-5 mr-3" />
                  Explore Collections
                </Link>
              </Button>
              <Button 
                asChild
                variant="outline" 
                className="border-2 border-old-money-charcoal text-old-money-charcoal hover:bg-old-money-charcoal hover:text-white px-10 py-4 text-lg font-medium tracking-wide"
              >
                <Link to="/fashion">Discover More</Link>
              </Button>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="relative animate-slide-up">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-6">
                <div className="bg-white border border-gray-200 p-6 hover:shadow-lg transition-all duration-300">
                  <img 
                    src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&h=200&fit=crop" 
                    alt="Fresh Groceries" 
                    className="w-full h-32 object-cover mb-4"
                  />
                  <h3 className="luxury-heading text-food-green text-lg">Organic Provisions</h3>
                  <p className="text-sm text-old-money-secondary body-text">Farm to table excellence</p>
                </div>
                <div className="bg-jewelry-black border border-gray-800 p-6 hover:shadow-lg transition-all duration-300 text-white">
                  <img 
                    src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=300&h=200&fit=crop" 
                    alt="Luxury Jewelry" 
                    className="w-full h-32 object-cover mb-4"
                  />
                  <h3 className="luxury-heading text-amber-400 text-lg">Fine Jewelry</h3>
                  <p className="text-sm text-gray-300 body-text">Timeless craftsmanship</p>
                </div>
              </div>
              <div className="space-y-6 mt-8">
                <div className="bg-house-black border border-gray-800 p-6 hover:shadow-lg transition-all duration-300 text-white">
                  <img 
                    src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=300&h=200&fit=crop" 
                    alt="Capsule Houses" 
                    className="w-full h-32 object-cover mb-4"
                  />
                  <h3 className="luxury-heading text-lg">Modern Living</h3>
                  <p className="text-sm text-gray-300 body-text">Architectural innovation</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ModernHero;
