import { useState } from "react";
import {
  Search,
  MapPin,
  Camera,
  Globe,
  Users,
  Shield,
  Package,
  Clock,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("LK");

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/global-search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const frequentlySearched = [
    "organic groceries",
    "designer clothing",
    "luxury properties",
    "fine dining",
    "premium electronics",
  ];

  return (
    <section className="relative min-h-[600px] bg-gradient-to-br from-primary via-primary/90 to-primary overflow-hidden">
      {/* Background overlay with subtle pattern */}
      <div className="absolute inset-0 bg-black/20"></div>

      {/* Background image */}
      <div className="absolute inset-0 opacity-30">
        <img
          src="/Generated Image September 14, 2025 - 11_06AM.png?w=1920&h=1080&fit=crop"
          alt="Heritage marketplace"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="relative container mx-auto px-4 py-16 lg:py-24">
        <div className="max-w-4xl">
          {/* Learn about section */}
          <div className="flex items-center gap-2 mb-6">
            <div className="w-6 h-6 bg-card rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-category-promotion rounded-full"></div>
            </div>
            <span className="text-primary-foreground text-sm font-medium">
              Learn about Heritage.com
            </span>
          </div>

          {/* Main heading */}
          <div className="mb-12">
            <h1 className="text-4xl lg:text-6xl xl:text-7xl font-bold text-primary-foreground leading-tight mb-6">
              The leading premium marketplace for
              <br />
              <span className="bg-gradient-to-r from-category-promotion/80 to-category-promotion bg-clip-text text-transparent">
                global heritage
              </span>
            </h1>
          </div>

          {/* Search section */}
          <div className="bg-card rounded-2xl shadow-2xl p-4 mb-8 max-w-4xl">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 flex items-center gap-3 px-4 py-2">
                  <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="What are you looking for today?"
                  className="flex-1 bg-transparent border-0 focus:outline-none text-foreground placeholder-muted-foreground text-lg"
                />
              </div>

              <div className="flex items-center gap-2 px-4 py-2 border-l border-border">
                <MapPin className="w-5 h-5 text-gray-400" />
                <select
                  title="Select Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="bg-transparent border-0 focus:outline-none text-foreground cursor-pointer"
                >
                  <option value="LK">🇱🇰 in LK</option>
                  <option value="US">🇺🇸 in US</option>
                  <option value="UK">🇬🇧 in UK</option>
                  <option value="AU">🇦🇺 in AU</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-3 hover:bg-accent"
                >
                  <Camera className="w-5 h-5 text-gray-500" />
                </Button>

                <Button 
                  onClick={handleSearch}
                  className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground px-8 py-3 rounded-xl text-lg font-semibold shadow-lg transition-all duration-200"
                >
                  <Search className="w-5 h-5 mr-2" />
                  Search
                </Button>
              </div>
            </div>
          </div>

          {/* Frequently searched */}
          <div className="mb-12">
            <div className="flex items-center gap-4 mb-4">
              <span className="text-primary-foreground/80 font-medium">
                Frequently searched:
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {frequentlySearched.map((term, index) => (
                <button
                  key={index}
                  className="px-4 py-2 bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 rounded-full text-primary-foreground text-sm hover:bg-primary-foreground/20 transition-colors duration-200"
                  onClick={() => {
                    setSearchQuery(term);
                    navigate(`/global-search?q=${encodeURIComponent(term)}`);
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-16 max-w-4xl">
          <div className="bg-primary-foreground/10 backdrop-blur-sm rounded-xl p-6 border border-primary-foreground/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Globe className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-primary-foreground">200+</div>
                <div className="text-primary-foreground/70 text-sm">Countries & Regions</div>
              </div>
            </div>
          </div>

          <div className="bg-primary-foreground/10 backdrop-blur-sm rounded-xl p-6 border border-primary-foreground/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <Users className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-primary-foreground">40M+</div>
                <div className="text-primary-foreground/70 text-sm">Active Buyers</div>
              </div>
            </div>
          </div>

          <div className="bg-primary-foreground/10 backdrop-blur-sm rounded-xl p-6 border border-primary-foreground/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Package className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-primary-foreground">200K+</div>
                <div className="text-primary-foreground/70 text-sm">Premium Suppliers</div>
              </div>
            </div>
          </div>

          <div className="bg-primary-foreground/10 backdrop-blur-sm rounded-xl p-6 border border-primary-foreground/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <Shield className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-primary-foreground">99.9%</div>
                <div className="text-primary-foreground/70 text-sm">Order Protection</div>
              </div>
            </div>
          </div>
        </div>

        {/* Trust indicators - Additional section */}
        <div className="flex items-center justify-center gap-8 mt-12 pt-8 border-t border-primary-foreground/20">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-green-100/20 rounded-full">
              <Clock className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <span className="text-primary-foreground font-semibold">Fast Delivery</span>
              <p className="text-primary-foreground/70 text-sm">Same day delivery</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="p-2 bg-yellow-100/20 rounded-full">
              <Star className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <span className="text-primary-foreground font-semibold">4.8 Rating</span>
              <p className="text-primary-foreground/70 text-sm">Trusted by millions</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100/20 rounded-full">
              <Shield className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <span className="text-primary-foreground font-semibold">Secure Payment</span>
              <p className="text-primary-foreground/70 text-sm">100% protected</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
