import React, { useState } from "react";
import {
  Globe,
  Shield,
  CheckCircle,
  Play,
  ArrowRight,
  TrendingUp,
  Award,
  Users,
} from "lucide-react";
import { About3 } from "./about3";

// Type definitions for better type safety
interface Stat {
  id: string;
  value: string;
  label: string;
  icon?: React.ReactNode;
}

interface FeatureCard {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
}

const Qualities = () => {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  // Platform statistics
  const stats: Stat[] = [
    {
      id: "stat-1",
      value: "250%+",
      label: "Average growth in user engagement",
      icon: <TrendingUp className="w-6 h-6" />,
    },
    {
      id: "stat-2",
      value: "$2.5M",
      label: "Annual savings per enterprise partner",
      icon: <Award className="w-6 h-6" />,
    },
    {
      id: "stat-3",
      value: "200+",
      label: "Integrations with top industry platforms",
      icon: <Globe className="w-6 h-6" />,
    },
    {
      id: "stat-4",
      value: "99.9%",
      label: "Customer satisfaction over the last year",
      icon: <Users className="w-6 h-6" />,
    },
  ];

  // Additional features
  const features: FeatureCard[] = [
    {
      id: "quality",
      title: "Quality Assured",
      description: "Third-party verified suppliers with proven track records",
      icon: <CheckCircle className="w-6 h-6 text-white" />,
      gradient: "from-green-400 to-green-600",
    },
    {
      id: "security",
      title: "Secure Payments",
      description: "Protected transactions with dispute resolution support",
      icon: <Shield className="w-6 h-6 text-white" />,
      gradient: "from-blue-400 to-blue-600",
    },
    {
      id: "global",
      title: "Global Reach",
      description: "Connect with suppliers from over 200 countries worldwide",
      icon: <Globe className="w-6 h-6 text-white" />,
      gradient: "from-purple-400 to-purple-600",
    },
  ];

  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-b from-amber-50/30 via-white to-orange-50/20">
      {/* Animated Background Decorations */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-amber-200 to-orange-300 rounded-full opacity-20 blur-xl animate-pulse" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-br from-orange-200 to-amber-300 rounded-full opacity-20 blur-xl animate-pulse delay-1000" />
      <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-gradient-to-br from-yellow-200 to-amber-200 rounded-full opacity-15 blur-lg" />

      <div className="relative container mx-auto px-4 py-16 lg:py-20 max-w-7xl z-10">
        {/* Header Section */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-6 py-3 mb-8 shadow-sm border border-white/30 hover:shadow-md transition-shadow duration-300">
            <div className="w-3 h-3 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full animate-pulse" />
            <span className="text-amber-800 text-sm font-medium">
              Learn about Heritage.com
            </span>
          </div>

          <h1 className="text-4xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-6">
            <span className="text-gray-800">Trade with confidence from</span>
            <br />
            <span className="bg-gradient-to-r from-category-promotion to-category-promotion/80 bg-clip-text text-transparent">
              production quality to purchase protection
            </span>
          </h1>

          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Connect with verified suppliers and protect your investments with
            our comprehensive trade assurance program
          </p>
        </div>

        {/* Main Feature Cards */}
        <div className="grid lg:grid-cols-2 gap-8 mb-20">
          {/* Verified Supplier Card */}
          <div
            className="group relative bg-white/90 backdrop-blur-sm rounded-3xl p-8 lg:p-12 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 cursor-pointer"
            onMouseEnter={() => setHoveredCard("supplier")}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-blue-100/30 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10">
              <div className="mb-8">
                <h3 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-6">
                  Ensure production quality with
                </h3>
                <div className="flex items-center gap-3 flex-wrap">
                  <CheckCircle className="w-8 h-8 text-blue-500 flex-shrink-0" />
                  <span className="text-3xl lg:text-4xl font-bold text-blue-600">
                    Verified
                  </span>
                  <span className="text-3xl lg:text-4xl font-bold text-gray-800">
                    Suppliers
                  </span>
                </div>
              </div>
              <p className="text-gray-600 text-lg leading-relaxed mb-8">
                Connect with a variety of suppliers with third-party-verified
                credentials and capabilities. Look for the "Verified" logo to
                begin sourcing with experienced suppliers your business can
                rely on.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-blue-600 text-white px-6 py-3 rounded-full transition-all duration-300 font-medium shadow-lg hover:shadow-xl group/btn">
                  <Play className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                  Watch video
                </button>
                <button className="flex items-center justify-center gap-2 border border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-3 rounded-full transition-all duration-300 bg-white font-medium hover:border-gray-400 group/btn">
                  Learn more
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
            <div className="absolute top-8 right-8 w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl opacity-50 group-hover:opacity-80 transition-all rotate-12 group-hover:rotate-6 duration-500" />
            <div className="absolute bottom-8 left-8 w-8 h-8 bg-gradient-to-br from-blue-200 to-blue-300 rounded-full opacity-30 group-hover:opacity-60 transition-opacity" />
          </div>

          {/* Trade Assurance Card */}
          <div
            className="group relative bg-white/90 backdrop-blur-sm rounded-3xl p-8 lg:p-12 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 cursor-pointer"
            onMouseEnter={() => setHoveredCard("assurance")}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-orange-50/50 to-yellow-100/30 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10">
              <div className="mb-8">
                <h3 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-6">
                  Protect your purchase with
                </h3>
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                    Trade Assurance
                  </span>
                </div>
              </div>
              <p className="text-gray-600 text-lg leading-relaxed mb-8">
                Source confidently with access to secure payment options,
                protection against product or shipping issues, and mediation
                support for any purchase-related concerns when you order and pay
                on Heritage.com.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-orange-600 text-white px-6 py-3 rounded-full transition-all duration-300 font-medium shadow-lg hover:shadow-xl group/btn">
                  <Play className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                  Watch video
                </button>
                <button className="flex items-center justify-center gap-2 border border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-3 rounded-full transition-all duration-300 bg-white font-medium hover:border-gray-400 group/btn">
                  Learn more
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
            <div className="absolute top-8 right-8 w-16 h-16 bg-gradient-to-br from-yellow-100 to-orange-200 rounded-2xl opacity-50 group-hover:opacity-80 transition-all rotate-12 group-hover:rotate-6 duration-500" />
            <div className="absolute bottom-8 left-8 w-8 h-8 bg-gradient-to-br from-orange-200 to-yellow-300 rounded-full opacity-30 group-hover:opacity-60 transition-opacity" />
          </div>
        </div>

        {/* Stats Section - Platform Performance Insights */}
        <div className="max-w-6xl mx-auto mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
              Platform Performance Insights
            </h2>
            <p className="text-xl text-gray-600 mb-6">
              Ensuring stability and scalability for all users
            </p>
          </div>
        </div>
        <About3 />
        {/* Call to Action Section */}
        <div className="text-center mt-20">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 lg:p-12 shadow-xl border border-white/50 max-w-4xl mx-auto hover:shadow-2xl transition-shadow duration-500">
            <h3 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
              Ready to start trading with confidence?
            </h3>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Join thousands of businesses already benefiting from our verified
              suppliers and trade assurance program
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button className="bg-gradient-to-r from-category-promotion to-category-promotion/80 hover:from-category-promotion/90 hover:to-category-promotion/70 text-category-promotion-foreground px-12 py-4 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 min-w-[280px] group">
                Start Trading Now
                <ArrowRight className="inline-block ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 hover:-translate-y-1 min-w-[200px]">
                Learn More
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Qualities;
