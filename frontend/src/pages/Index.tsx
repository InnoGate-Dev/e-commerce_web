import React from "react";
import CategoryShowcase from "@/components/CategoryShowcase";
import FactorySourceSection from "@/components/PromotionsSection";
import Hero from "@/components/Hero";
import Qualities from "@/components/Quality";
import { WobbleCardDemo } from "@/components/FeaturedCollections";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Hero />
      <CategoryShowcase />
      <WobbleCardDemo />
      <FactorySourceSection />
      <Qualities />
    </div>
  );
};

export default Index;
