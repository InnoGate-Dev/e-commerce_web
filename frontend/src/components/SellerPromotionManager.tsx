import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Edit, Trash2, Eye, Calendar } from "lucide-react";

interface Promotion {
  id: string;
  title: string;
  description: string;
  discount: string;
  category: string;
  validUntil: string;
  status: "active" | "pending" | "draft";
  type: "flash" | "seasonal" | "category";
}

const SellerPromotionManager = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([
    {
      id: "PROMO-001",
      title: "Fresh Produce Sale",
      description: "20% off on all fresh vegetables",
      discount: "20%",
      category: "Groceries",
      validUntil: "2024-06-15",
      status: "active",
      type: "category",
    },
    {
      id: "PROMO-002",
      title: "Weekend Flash Sale",
      description: "Limited time offer on selected items",
      discount: "30%",
      category: "Groceries",
      validUntil: "2024-06-10",
      status: "pending",
      type: "flash",
    },
  ]);

  const [isCreating, setIsCreating] = useState(false);
  const [newPromotion, setNewPromotion] = useState({
    title: "",
    description: "",
    discount: "",
    category: "",
    validUntil: "",
    type: "category" as const,
  });

  const handleCreatePromotion = () => {
    if (
      newPromotion.title &&
      newPromotion.description &&
      newPromotion.discount
    ) {
      const promotion: Promotion = {
        id: `PROMO-${Date.now()}`,
        ...newPromotion,
        status: "draft",
      };
      setPromotions([...promotions, promotion]);
      setNewPromotion({
        title: "",
        description: "",
        discount: "",
        category: "",
        validUntil: "",
        type: "category",
      });
      setIsCreating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "draft":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          Promotion Management
        </h2>
        <Button
          onClick={() => setIsCreating(true)}
          className="bg-primary hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Promotion
        </Button>
      </div>

      {isCreating && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Promotion</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={newPromotion.title}
                  onChange={(e) =>
                    setNewPromotion({ ...newPromotion, title: e.target.value })
                  }
                  placeholder="Promotion title"
                />
              </div>
              <div>
                <Label htmlFor="discount">Discount</Label>
                <Input
                  id="discount"
                  value={newPromotion.discount}
                  onChange={(e) =>
                    setNewPromotion({
                      ...newPromotion,
                      discount: e.target.value,
                    })
                  }
                  placeholder="e.g., 20% or $50"
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={newPromotion.category}
                  onChange={(e) =>
                    setNewPromotion({
                      ...newPromotion,
                      category: e.target.value,
                    })
                  }
                  placeholder="Product category"
                />
              </div>
              <div>
                <Label htmlFor="validUntil">Valid Until</Label>
                <Input
                  id="validUntil"
                  type="date"
                  value={newPromotion.validUntil}
                  onChange={(e) =>
                    setNewPromotion({
                      ...newPromotion,
                      validUntil: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="type">Type</Label>
                <Select
                  value={newPromotion.type}
                  onValueChange={(value: "category" | "flash" | "seasonal") =>
                    setNewPromotion({ ...newPromotion, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="category">Category Sale</SelectItem>
                    <SelectItem value="flash">Flash Sale</SelectItem>
                    <SelectItem value="seasonal">Seasonal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={newPromotion.description}
                onChange={(e) =>
                  setNewPromotion({
                    ...newPromotion,
                    description: e.target.value,
                  })
                }
                placeholder="Promotion description"
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleCreatePromotion}>Create Promotion</Button>
              <Button variant="outline" onClick={() => setIsCreating(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {promotions.map((promotion) => (
          <Card
            key={promotion.id}
            className="hover:shadow-lg transition-shadow"
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg">{promotion.title}</CardTitle>
                <Badge className={getStatusColor(promotion.status)}>
                  {promotion.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-3">{promotion.description}</p>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Discount:</span>
                  <span className="font-medium text-green-600">
                    {promotion.discount}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Category:</span>
                  <span className="text-sm">{promotion.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Valid Until:</span>
                  <span className="text-sm flex items-center">
                    <Calendar className="w-3 h-3 mr-1" />
                    {promotion.validUntil}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline">
                  <Eye className="w-3 h-3 mr-1" />
                  View
                </Button>
                <Button size="sm" variant="outline">
                  <Edit className="w-3 h-3 mr-1" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SellerPromotionManager;
