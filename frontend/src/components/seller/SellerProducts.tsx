import React from "react";
import DashboardItemReader from "@/components/DashboardItemReader";

interface Product {
  id: string;
  title: string;
  description: string;
  status: "active" | "pending" | "draft";
  type: "product";
  createdAt: string;
}

interface SellerProductsProps {
  products: Product[];
  handleProductView: (id: string) => void;
  handleProductEdit: (id: string) => void;
  handleProductDelete: (id: string) => void;
  handleAddProduct: () => void;
}

const SellerProducts: React.FC<SellerProductsProps> = ({
  products,
  handleProductView,
  handleProductEdit,
  handleProductDelete,
  handleAddProduct,
}) => {
  return (
    <DashboardItemReader
      items={products}
      type="products"
      onView={handleProductView}
      onEdit={handleProductEdit}
      onDelete={handleProductDelete}
      onAdd={handleAddProduct}
    />
  );
};

export default SellerProducts;
