import React from "react";
import {
  Scissors,
  Headphones,
  Coffee,
  Clipboard,
  Sparkles,
  Gem,
  Baby,
  Armchair,
  Briefcase,
  Shirt,
  Dumbbell,
  Car,
  Package,
  Wrench,
  Factory,
  Home,
  ChevronRight,
} from "lucide-react";

const CategoriesShowcase = () => {
  const stats = [
    { value: "200M+", label: "products" },
    { value: "200K+", label: "suppliers" },
    { value: "5,900", label: "product categories" },
    { value: "200+", label: "countries and regions" },
  ];

  const categories = [
    { icon: Scissors, label: "Environment" },
    { icon: Headphones, label: "Consumer Electronics" },
    { icon: Coffee, label: "Home & Garden" },
    { icon: Clipboard, label: "Commercial Equipment & Supplies" },
    { icon: Sparkles, label: "Beauty" },
    { icon: Gem, label: "Jewelry, Eyewear, Watches & Accessories" },
    { icon: Baby, label: "Mother, Kids & Toys" },
    { icon: Armchair, label: "Furniture" },
    { icon: Briefcase, label: "Business Services" },
    { icon: Shirt, label: "Apparel & Accessories" },
    { icon: Dumbbell, label: "Sports & Entertainment" },
    { icon: Car, label: "Vehicle Parts & Accessories" },
    { icon: Package, label: "Packaging & Printing" },
    { icon: Wrench, label: "Tools & Hardware" },
    { icon: Factory, label: "Industrial Machinery" },
    { icon: Home, label: "Construction & Real Estate" },
  ];

  return (
    <div className="bg-background py-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start mb-16">
          {/* Title */}
          <div className="lg:max-w-2xl mb-8 lg:mb-0">
            <h1 className="text-3xl lg:text-5xl font-bold text-foreground leading-tight font-sans">
              Explore millions of offerings tailored to your business needs
            </h1>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-8 lg:gap-12">
            {stats.map((stat, index) => (
              <div key={index} className="text-right">
                <div className="text-3xl lg:text-4xl font-bold text-category-promotion mb-1">
                  {stat.value}
                </div>
                <div className="text-muted-foreground text-sm lg:text-base">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Categories Grid */}
        <div className="relative">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 lg:gap-6">
            {categories.map((category, index) => {
              const IconComponent = category.icon;
              return (
                <div
                  key={index}
                  className="bg-muted rounded-full p-6 lg:p-8 flex flex-col items-center justify-center hover:bg-accent transition-colors duration-200 cursor-pointer group min-h-[120px] lg:min-h-[140px]"
                >
                  <IconComponent className="w-8 h-8 lg:w-10 lg:h-10 text-muted-foreground mb-3 group-hover:text-foreground transition-colors" />
                  <span className="text-xs lg:text-sm text-muted-foreground text-center leading-tight font-medium group-hover:text-foreground transition-colors">
                    {category.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoriesShowcase;
