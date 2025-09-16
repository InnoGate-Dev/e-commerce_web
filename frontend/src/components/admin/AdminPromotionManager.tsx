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
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";

interface AdminPromotion {
  id: string;
  title: string;
  description: string;
  discount: string;
  category: string;
  validUntil: string;
  status: "active" | "pending" | "draft" | "rejected";
  type: "flash" | "seasonal" | "category" | "featured";
  seller: string;
  priority: "high" | "medium" | "low";
}

const AdminPromotionManager = () => {
  const [promotions, setPromotions] = useState<AdminPromotion[]>([
    {
      id: "PROMO-001",
      title: "Flash Sale: Fresh Groceries",
      description: "Get 30% off on all fresh fruits and vegetables",
      discount: "30%",
      category: "Groceries",
      validUntil: "2024-06-10",
      status: "pending",
      type: "flash",
      seller: "Fresh Market Store",
      priority: "high",
    },
    {
      id: "PROMO-002",
      title: "Luxury Jewelry Collection",
      description: "Exclusive 20% discount on diamond jewelry",
      discount: "20%",
      category: "Jewelry",
      validUntil: "2024-06-15",
      status: "active",
      type: "category",
      seller: "Diamond Dreams",
      priority: "medium",
    },
  ]);

  const [isCreating, setIsCreating] = useState(false);
  const [newPromotion, setNewPromotion] = useState({
    title: "",
    description: "",
    discount: "",
    category: "",
    validUntil: "",
    type: "featured" as const,
    seller: "",
    priority: "medium" as const,
  });

  const handleCreatePromotion = () => {
    if (
      newPromotion.title &&
      newPromotion.description &&
      newPromotion.discount
    ) {
      const promotion: AdminPromotion = {
        id: `PROMO-${Date.now()}`,
        ...newPromotion,
        status: "active",
      };
      setPromotions([...promotions, promotion]);
      setNewPromotion({
        title: "",
        description: "",
        discount: "",
        category: "",
        validUntil: "",
        type: "featured",
        seller: "",
        priority: "medium",
      });
      setIsCreating(false);
    }
  };

  const handleApprovePromotion = (id: string) => {
    setPromotions(
      promotions.map((promo) =>
        promo.id === id ? { ...promo, status: "active" as const } : promo,
      ),
    );
  };

  const handleRejectPromotion = (id: string) => {
    setPromotions(
      promotions.map((promo) =>
        promo.id === id ? { ...promo, status: "rejected" as const } : promo,
      ),
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          Admin Promotion Management
        </h2>
        <Button
          onClick={() => setIsCreating(true)}
          className="bg-purple-600 hover:bg-purple-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Featured Promotion
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {promotions.filter((p) => p.status === "active").length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {promotions.filter((p) => p.status === "pending").length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-red-600">
                  {promotions.filter((p) => p.status === "rejected").length}
                </p>
              </div>
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-blue-600">
                  {promotions.length}
                </p>
              </div>
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {isCreating && (
        <Card>
          <CardHeader>
            <CardTitle>Create Featured Promotion</CardTitle>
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
                <Label htmlFor="seller">Seller/Partner</Label>
                <Input
                  id="seller"
                  value={newPromotion.seller}
                  onChange={(e) =>
                    setNewPromotion({ ...newPromotion, seller: e.target.value })
                  }
                  placeholder="Seller name"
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
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={newPromotion.priority}
                  onValueChange={(value: any) =>
                    setNewPromotion({ ...newPromotion, priority: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High Priority</SelectItem>
                    <SelectItem value="medium">Medium Priority</SelectItem>
                    <SelectItem value="low">Low Priority</SelectItem>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {promotions.map((promotion) => (
          <Card
            key={promotion.id}
            className="hover:shadow-lg transition-shadow"
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg">{promotion.title}</CardTitle>
                <div className="flex gap-2">
                  <Badge className={getStatusColor(promotion.status)}>
                    {promotion.status}
                  </Badge>
                  <Badge className={getPriorityColor(promotion.priority)}>
                    {promotion.priority}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-3">{promotion.description}</p>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Seller:</span>
                  <span className="text-sm font-medium">
                    {promotion.seller}
                  </span>
                </div>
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
              <div className="flex gap-2 flex-wrap">
                {promotion.status === "pending" && (
                  <>
                    <Button
                      size="sm"
                      onClick={() => handleApprovePromotion(promotion.id)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRejectPromotion(promotion.id)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <XCircle className="w-3 h-3 mr-1" />
                      Reject
                    </Button>
                  </>
                )}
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

export default AdminPromotionManager;
