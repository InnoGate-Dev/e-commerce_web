import React from 'react';
import { Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const Properties = () => {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto px-4 py-16 mt-16 flex flex-col items-center justify-center min-h-[50vh] text-center">
      <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
        <Building className="w-10 h-10 text-primary" />
      </div>
      <h1 className="text-4xl font-bold mb-4">Premium Properties</h1>
      <p className="text-muted-foreground max-w-lg mb-8">
        Discover your dream home or investment property. Our listings are being updated.
      </p>
      <Button onClick={() => navigate("/")}>Return Home</Button>
    </div>
  );
};

export default Properties;
