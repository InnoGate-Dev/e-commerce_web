import React from "react";
import { Play } from "lucide-react";

const FactorySourceSection = () => {
  const cards = [
    {
      id: 1,
      title: "Get samples",
      subtitle: "",
      image:
        "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=600&h=400&fit=crop",
      buttonText: "View more",
      buttonStyle: "bg-black bg-opacity-40 hover:bg-opacity-60 text-white",
      hasIcon: false,
    },
    {
      id: 2,
      title: "Connect with top-ranking",
      subtitle: "manufacturers",
      image:
        "https://images.unsplash.com/photo-1565793298595-6a879b1d9492?w=600&h=400&fit=crop",
      buttonText: "View more",
      buttonStyle: "bg-black bg-opacity-40 hover:bg-opacity-60 text-white",
      hasIcon: false,
    },
    {
      id: 3,
      title: "Take factory live tours",
      subtitle: "",
      image:
        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=400&fit=crop",
      buttonText: "View LIVE",
      buttonStyle: "bg-orange-500 hover:bg-orange-600 text-white",
      hasIcon: true,
    },
  ];

  return (
    <div className="bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Section Title */}
        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-8 lg:mb-12">
          Source direct-from-factory
        </h2>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {cards.map((card) => (
            <div
              key={card.id}
              className="relative group rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              {/* Background Image */}
              <div className="relative h-80 lg:h-96 overflow-hidden">
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {/* Dark Overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-30 group-hover:bg-opacity-40 transition-all duration-300"></div>
              </div>

              {/* Content Overlay */}
              <div className="absolute inset-0 flex flex-col justify-between p-6 lg:p-8 text-white">
                {/* Top Content */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl lg:text-2xl font-bold mb-1 leading-tight">
                      {card.title}
                    </h3>
                    {card.subtitle && (
                      <h3 className="text-xl lg:text-2xl font-bold leading-tight">
                        {card.subtitle}
                      </h3>
                    )}
                  </div>
                  {card.hasIcon && (
                    <div className="bg-orange-500 rounded-full p-2 flex-shrink-0">
                      <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                    </div>
                  )}
                </div>

                {/* Bottom Button */}
                <div className="flex justify-start">
                  <button
                    className={`px-6 py-3 rounded-lg font-medium text-sm lg:text-base transition-all duration-300 ${card.buttonStyle}`}
                  >
                    {card.buttonText}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FactorySourceSection;
