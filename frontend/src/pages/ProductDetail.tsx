import React from 'react';
import { useParams } from 'react-router-dom';

import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <div className="container mx-auto px-4 py-16 mt-16">
      <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">Product Detail</h1>
        <p className="text-muted-foreground">Product ID: {id}</p>
        <p className="mt-4">Product details are being loaded...</p>
      </div>
    </div>
  );
};

export default ProductDetail;
