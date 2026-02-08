import { useEffect, useState } from "react";
import { getRecommendations } from "@/lib/recommendationApi";
import { requirementApi, Requirement } from "@/lib/requirementApi";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function RequirementRecommendations({ limit = 4 }: { limit?: number }) {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const ids = await getRecommendations(limit, "requirement");
        if (ids && ids.length > 0) {
           const reqPromises = ids.map(id => requirementApi.getRequirementById(id));
           const reqDetails = await Promise.all(reqPromises);
           setRequirements(reqDetails.filter(r => r));
        }
      } catch (e) {
        console.error("Failed to load requirement recommendations", e);
      } finally {
        setLoading(false);
      }
    };
    fetchRecs();
  }, [limit]);

  if (loading) return null;
  if (requirements.length === 0) return null;

  return (
    <div className="space-y-4 my-8">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        <FileText className="w-6 h-6" /> Recommended Requirements
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {requirements.map((req) => (
          <Card key={req.id} className="hover:shadow-lg transition-all duration-300 cursor-pointer group" onClick={() => navigate(`/requirements/${req.id}`)}>
             <CardContent className="p-6">
                 <div className="flex justify-between items-start mb-4">
                     <Badge variant="outline" className="text-xs font-normal">
                         {req.quantity ? `Qty: ${req.quantity}` : 'No Qty'}
                     </Badge>
                     <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(req.created_at).toLocaleDateString()}
                     </span>
                 </div>
                 <h3 className="font-semibold text-lg mb-2 line-clamp-1 group-hover:text-primary transition-colors">{req.name}</h3>
                 <p className="text-sm text-muted-foreground line-clamp-3 mb-4 h-14">
                    {req.description || "No description provided."}
                 </p>
                 <Button className="w-full group-hover:bg-primary/90" variant="secondary">
                     View Details
                 </Button>
             </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
