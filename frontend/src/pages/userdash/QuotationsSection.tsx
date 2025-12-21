import { useState, useEffect } from "react";
import { quotationApi, Quotation } from "@/lib/quotationApi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Clock, CheckCircle, DollarSign } from "lucide-react";
import { toast } from "sonner";

export default function QuotationsSection() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    pending: 0,
    offered: 0,
    accepted: 0,
  });

  useEffect(() => {
    fetchQuotations();
  }, []);

  const fetchQuotations = async () => {
    try {
      setLoading(true);
      const response = await quotationApi.getSellerQuotations();
      const quotationsList = response.quotations || [];
      setQuotations(quotationsList);

      // Calculate stats
      const stats = quotationsList.reduce(
        (acc: any, quotation: Quotation) => {
          if (quotation.status === 'pending') acc.pending++;
          else if (quotation.status === 'offered') acc.offered++;
          else if (quotation.status === 'accepted') acc.accepted++;
          return acc;
        },
        { pending: 0, offered: 0, accepted: 0 }
      );
      setStats(stats);
    } catch (error) {
      console.error("Failed to fetch quotations:", error);
      toast.error("Failed to load quotations");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500";
      case "offered":
        return "bg-blue-500";
      case "accepted":
        return "bg-green-500";
      case "rejected":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const formatPrice = (price?: number) => price ? `$${price.toFixed(2)}` : "N/A";

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading quotations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Quotation Requests</h2>
        <p className="text-muted-foreground">
          Manage your quotation requests and offers
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-yellow-500" />
              Pending
            </CardTitle>
            <CardDescription>Awaiting response</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.pending}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-500" />
              Offered
            </CardTitle>
            <CardDescription>Quotations sent</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.offered}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Accepted
            </CardTitle>
            <CardDescription>Completed deals</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.accepted}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Quotations</CardTitle>
          <CardDescription>Your latest quotation activity</CardDescription>
        </CardHeader>
        <CardContent>
          {quotations.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No quotation requests yet</p>
              <p className="text-sm mt-2">Quotations will appear here when customers request them</p>
            </div>
          ) : (
            <div className="space-y-4">
              {quotations.slice(0, 10).map((quotation) => (
                <div
                  key={quotation.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium">
                        {quotation.quo_type === 'initial' ? 'Initial Quote' : 'Custom Quote'}
                      </p>
                      <Badge className={getStatusColor(quotation.status)} variant="secondary">
                        {quotation.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Customer: {quotation.customer_name || 'Unknown'}
                      {quotation.item_count && ` •  ${quotation.item_count} items`}
                    </p>
                    {quotation.location && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Location: {quotation.location}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    {quotation.total_price && (
                      <p className="font-semibold flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        {formatPrice(quotation.total_price)}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">{formatDate(quotation.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
