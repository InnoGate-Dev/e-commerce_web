import React from "react";
import {
  ShoppingCart,
  Heart,
  CreditCard,
  Star,
  Eye,
  Clock,
  Package,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface StatItem {
  title: string;
  value: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  color: string;
}

interface Order {
  id: string;
  date: string;
  restaurant: string;
  items: string;
  amount: string;
  status: string;
  rating: number | null;
}

interface CustomerOverviewProps {
  stats: StatItem[];
  recentOrders: Order[];
  handleOrderAction: (action: string, orderId: string) => void;
}

const CustomerOverview: React.FC<CustomerOverviewProps> = ({
  stats,
  recentOrders,
  handleOrderAction,
}) => {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card
            key={index}
            className="hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm border border-gray-100/50"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`p-4 rounded-xl bg-gradient-to-r ${
                    stat.color === "blue"
                      ? "from-blue-100 to-blue-200"
                      : stat.color === "red"
                        ? "from-red-100 to-red-200"
                        : stat.color === "green"
                          ? "from-green-100 to-green-200"
                          : "from-yellow-100 to-yellow-200"
                  }`}
                >
                  <stat.icon
                    className={`w-6 h-6 ${
                      stat.color === "blue"
                        ? "text-blue-600"
                        : stat.color === "red"
                          ? "text-red-600"
                          : stat.color === "green"
                            ? "text-green-600"
                            : "text-yellow-600"
                    }`}
                  />
                </div>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">
                {stat.value}
              </h3>
              <p className="text-gray-600 font-medium">{stat.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Orders */}
      <Card className="bg-white/80 backdrop-blur-sm border border-gray-100/50">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Recent Orders
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentOrders.slice(0, 3).map((order, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-5 bg-gray-50/50 rounded-xl hover:bg-gray-100/50 transition-colors duration-200"
              >
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{order.id}</p>
                  <p className="text-sm text-gray-600">
                    {order.restaurant} • {order.date}
                  </p>
                  <p className="text-sm text-gray-500">{order.items}</p>
                </div>
                <div className="text-right flex items-center gap-4">
                  <div>
                    <p className="font-bold text-gray-900">{order.amount}</p>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        order.status === "Delivered"
                          ? "bg-green-100 text-green-700"
                          : order.status === "In Transit"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOrderAction("View", order.id)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerOverview;
