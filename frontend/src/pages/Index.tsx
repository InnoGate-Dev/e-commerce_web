
import React from 'react';
import ModernHero from '@/components/ModernHero';
import CategoryShowcase from '@/components/CategoryShowcase';
import FeaturedCollections from '@/components/FeaturedCollections';
import TrustBadges from '@/components/TrustBadges';
import ModernNewsletter from '@/components/ModernNewsletter';
import PromotionsSection from '@/components/PromotionsSection';

const Index = () => {
  return (
    <div className="min-h-screen">
      <ModernHero />
      <CategoryShowcase />
      <FeaturedCollections />
      <PromotionsSection />
      <TrustBadges />
      <ModernNewsletter />
    </div>
  );
};

export default Index;
