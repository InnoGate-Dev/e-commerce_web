import { useState, useEffect } from "react";
import { requirementApi, Requirement } from "@/lib/requirementApi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, TrendingUp, MapPin } from "lucide-react";
import { toast } from "sonner";

export default function RequirementsSection() {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequirements();
  }, []);

  const fetchRequirements = async () => {
    try {
      setLoading(true);
      const response = await requirementApi.getAllRequirements();
      setRequirements(response.requirements || []);
    } catch (error) {
      console.error("Failed to fetch requirements:", error);
      toast.error("Failed to load requirements");
    } finally {
      setLoading(false);
    }
  };

  const getNewThisWeek = () => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    return requirements.filter(req => new Date(req.created_at) > oneWeekAgo).length;
  };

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
          <p className="mt-4 text-muted-foreground">Loading requirements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Requirements</h2>
        <p className="text-muted-foreground">
          View customer requirements and product requests
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-blue-500" />
              Total Requirements
            </CardTitle>
            <CardDescription>All posted requirements</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{requirements.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              New This Week
            </CardTitle>
            <CardDescription>Recent postings</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{getNewThisWeek()}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Customer Requirements</CardTitle>
          <CardDescription>Browse what customers are looking for</CardDescription>
        </CardHeader>
        <CardContent>
          {requirements.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ClipboardList className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No requirements posted yet</p>
              <p className="text-sm mt-2">Customer requirements will appear here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requirements.slice(0, 10).map((requirement) => (
                <div
                  key={requirement.id}
                  className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium">{requirement.name}</h3>
                    {requirement.quantity && (
                      <Badge variant="secondary">Qty: {requirement.quantity}</Badge>
                    )}
                  </div>
                  {requirement.description && (
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                      {requirement.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-4">
                      <span>By: {requirement.customer_name || 'Unknown'}</span>
                      {requirement.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {requirement.location}
                        </span>
                      )}
                    </div>
                    <span>{formatDate(requirement.created_at)}</span>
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
