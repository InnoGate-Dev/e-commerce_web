import React from "react";
import CategoryShowcase from "@/components/CategoryShowcase";
import FactorySourceSection from "@/components/PromotionsSection";
import Hero from "@/components/Hero";
import Qualities from "@/components/Quality";
import { Feature166 } from "@/components/feature166";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Hero />
      <CategoryShowcase />
      <Feature166 />
      <FactorySourceSection />
      <Qualities />
    </div>
  );
};

export default Index;
