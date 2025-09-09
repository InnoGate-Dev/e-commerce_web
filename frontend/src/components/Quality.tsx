import React, { useState } from "react";
import {
  Globe,
  Users,
  Shield,
  Package,
  CheckCircle,
  Play,
  ArrowRight,
} from "lucide-react";

const Qualities = () => {
  const [hoveredCard, setHoveredCard] = useState(null);

  const stats = [
    {
      icon: Globe,
      value: "200+",
      label: "Countries & Regions",
      color: "blue",
    },
    {
      icon: Users,
      value: "40M+",
      label: "Active Buyers",
      color: "green",
    },
    {
      icon: Package,
      value: "200K+",
      label: "Premium Suppliers",
      color: "purple",
    },
    {
      icon: Shield,
      value: "99.9%",
      label: "Order Protection",
      color: "orange",
    },
  ];

  const colorVariants = {
    blue: {
      bg: "bg-blue-100",
      text: "text-blue-600",
      border: "border-blue-200",
    },
    green: {
      bg: "bg-green-100",
      text: "text-green-600",
      border: "border-green-200",
    },
    purple: {
      bg: "bg-purple-100",
      text: "text-purple-600",
      border: "border-purple-200",
    },
    orange: {
      bg: "bg-orange-100",
      text: "text-orange-600",
      border: "border-orange-200",
    },
  };

  return (
    <section className="relative min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0,0,0,0.15) 1px, transparent 0)`,
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* Decorative shapes */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-amber-200 to-orange-300 rounded-full opacity-20 blur-xl" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-br from-orange-200 to-amber-300 rounded-full opacity-20 blur-xl" />
      <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-gradient-to-br from-yellow-200 to-amber-200 rounded-full opacity-15 blur-lg" />

      <div className="relative container mx-auto px-4 py-16 lg:py-20 max-w-7xl">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-6 py-3 mb-8 shadow-sm border border-white/30">
            <div className="w-3 h-3 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full animate-pulse" />
            <span className="text-amber-800 text-sm font-medium">
              Learn about Heritage.com
            </span>
          </div>

          <h1 className="text-4xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-6">
            <span className="text-gray-800">Trade with confidence from</span>
            <br />
            <span className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 bg-clip-text text-transparent">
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
            className="group relative bg-white/90 backdrop-blur-sm rounded-3xl p-8 lg:p-12 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
            onMouseEnter={() => setHoveredCard("supplier")}
            onMouseLeave={() => setHoveredCard(null)}
          >
            {/* Card background gradient */}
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
                    Supplier
                  </span>
                </div>
              </div>

              <p className="text-gray-600 text-lg leading-relaxed mb-8">
                Connect with a variety of suppliers with third-party-verified
                credentials and capabilities. Look for the "Verified" logo to
                begin sourcing with experienced suppliers your business could
                rely on.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <button className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-blue-600 text-white px-6 py-3 rounded-full transition-all duration-300 font-medium shadow-lg hover:shadow-xl">
                  <Play className="w-5 h-5" />
                  Watch video
                </button>
                <button className="flex items-center justify-center gap-2 border border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-3 rounded-full transition-all duration-300 bg-white font-medium hover:border-gray-400">
                  Learn more
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-8 right-8 w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl opacity-50 group-hover:opacity-80 transition-opacity rotate-12 group-hover:rotate-6 transition-transform duration-500" />
            <div className="absolute bottom-8 left-8 w-8 h-8 bg-gradient-to-br from-blue-200 to-blue-300 rounded-full opacity-30 group-hover:opacity-60 transition-opacity" />
          </div>

          {/* Trade Assurance Card */}
          <div
            className="group relative bg-white/90 backdrop-blur-sm rounded-3xl p-8 lg:p-12 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
            onMouseEnter={() => setHoveredCard("assurance")}
            onMouseLeave={() => setHoveredCard(null)}
          >
            {/* Card background gradient */}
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
                <button className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-orange-600 text-white px-6 py-3 rounded-full transition-all duration-300 font-medium shadow-lg hover:shadow-xl">
                  <Play className="w-5 h-5" />
                  Watch video
                </button>
                <button className="flex items-center justify-center gap-2 border border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-3 rounded-full transition-all duration-300 bg-white font-medium hover:border-gray-400">
                  Learn more
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-8 right-8 w-16 h-16 bg-gradient-to-br from-yellow-100 to-orange-200 rounded-2xl opacity-50 group-hover:opacity-80 transition-opacity rotate-12 group-hover:rotate-6 transition-transform duration-500" />
            <div className="absolute bottom-8 left-8 w-8 h-8 bg-gradient-to-br from-orange-200 to-yellow-300 rounded-full opacity-30 group-hover:opacity-60 transition-opacity" />
          </div>
        </div>

        {/* Stats Section */}
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
              Trusted by businesses worldwide
            </h2>
            <p className="text-xl text-gray-600">
              Join millions of businesses that trade with confidence on our
              platform
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const colors = colorVariants[stat.color];
              const Icon = stat.icon;

              return (
                <div
                  key={index}
                  className="group bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="text-center">
                    <div
                      className={`inline-flex p-4 rounded-2xl ${colors.bg} ${colors.border} border mb-4 group-hover:scale-110 transition-transform duration-300 shadow-sm`}
                    >
                      <Icon className={`w-8 h-8 ${colors.text}`} />
                    </div>
                    <div
                      className={`text-3xl lg:text-4xl font-bold ${colors.text} mb-2 transition-colors duration-300`}
                    >
                      {stat.value}
                    </div>
                    <div className="text-gray-600 font-medium text-sm lg:text-base group-hover:text-gray-700 transition-colors duration-300">
                      {stat.label}
                    </div>
                  </div>

                  {/* Subtle hover background */}
                  <div
                    className={`absolute inset-0 ${colors.bg} opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-2xl`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Call to Action Section */}
        <div className="text-center mt-20">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 lg:p-12 shadow-xl border border-white/50 max-w-4xl mx-auto">
            <h3 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
              Ready to start trading with confidence?
            </h3>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Join thousands of businesses already benefiting from our verified
              suppliers and trade assurance program
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white px-12 py-4 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 min-w-[280px]">
                Start Trading with Confidence
              </button>
              <button className="border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 min-w-[200px]">
                Learn More
              </button>
            </div>
          </div>
        </div>

        {/* Additional Features */}
        <div className="mt-16 grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <div className="text-center p-6 bg-white/70 backdrop-blur-sm rounded-2xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <h4 className="text-xl font-bold text-gray-800 mb-2">
              Quality Assured
            </h4>
            <p className="text-gray-600">
              Third-party verified suppliers with proven track records
            </p>
          </div>

          <div className="text-center p-6 bg-white/70 backdrop-blur-sm rounded-2xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h4 className="text-xl font-bold text-gray-800 mb-2">
              Secure Payments
            </h4>
            <p className="text-gray-600">
              Protected transactions with dispute resolution support
            </p>
          </div>

          <div className="text-center p-6 bg-white/70 backdrop-blur-sm rounded-2xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <h4 className="text-xl font-bold text-gray-800 mb-2">
              Global Reach
            </h4>
            <p className="text-gray-600">
              Connect with suppliers from over 200 countries worldwide
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Qualities;
