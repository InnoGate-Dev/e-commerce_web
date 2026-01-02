import { useState, useEffect } from "react";
import { requirementApi, Requirement } from "@/lib/requirementApi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, TrendingUp, Plus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function RequirementsSection() {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    quantity: "",
  });
  const [creating, setCreating] = useState(false); // To show loading state during creation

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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Product Name is required");
      return;
    }

    try {
        setCreating(true);
        await requirementApi.createRequirement({
            name: formData.name,
            description: formData.description,
            quantity: formData.quantity ? parseInt(formData.quantity) : undefined,
        });
        toast.success("Requirement posted successfully");
        setIsCreateOpen(false);
        setFormData({ name: "", description: "", quantity: "" });
        fetchRequirements();
    } catch (error) {
        console.error("Failed to create requirement:", error);
        toast.error("Failed to post requirement");
    } finally {
        setCreating(false);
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
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Requirements</h2>
          <p className="text-muted-foreground">
            View customer requirements and product requests
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Post Requirement
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Post a Requirement</DialogTitle>
              <DialogDescription>
                Inform others about products you need. Provide detailed descriptions.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. Organic Coconut Oil"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity (Optional)</Label>
                <Input
                  id="quantity"
                  type="number"
                  placeholder="e.g. 100"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (Detailed)</Label>
                <Textarea
                  id="description"
                  placeholder="Mention expected quality level, specific conditions, packaging requirements, etc."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="min-h-[120px]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={creating}>
                  {creating ? "Posting..." : "Post Requirement"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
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
                    <div className="text-sm text-muted-foreground mb-3 whitespace-pre-wrap">
                      {requirement.description}
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs text-muted-foreground mt-4">
                    <div className="flex items-center gap-4">
                      <span>By: {requirement.customer_name || 'Unknown'}</span>
                    </div>
                    <span>{formatDate(requirement.created_at)}</span>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t">
                    <RequirementComments requirementId={requirement.id} />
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

function RequirementComments({ requirementId }: { requirementId: string }) {
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const data = await requirementApi.getRequirementComments(requirementId);
      setComments(data || []);
    } catch (error) {
      console.error("Failed to fetch comments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      await requirementApi.addRequirementComment(requirementId, newComment);
      setNewComment("");
      fetchComments();
      toast.success("Comment added");
    } catch (error) {
      toast.error("Failed to add comment");
    }
  };

  const toggleComments = () => {
    if (!isExpanded) {
      fetchComments();
    }
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="space-y-2">
      <button 
        onClick={toggleComments}
        className="text-sm text-blue-500 hover:underline flex items-center gap-1"
      >
        {isExpanded ? 'Hide Comments' : 'Show Comments'}
      </button>
      
      {isExpanded && (
        <div className="space-y-3 mt-2">
          <div className="max-h-60 overflow-y-auto space-y-2 p-2 bg-muted/20 rounded-md">
            {loading ? (
              <p className="text-xs text-center text-muted-foreground">Loading...</p>
            ) : comments.length === 0 ? (
              <p className="text-xs text-center text-muted-foreground">No comments yet.</p>
            ) : (
              comments.map((c) => (
                <div key={c.id} className="text-sm bg-background p-2 rounded border">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-semibold text-xs">{c.user_name || 'User'}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(c.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p>{c.comment}</p>
                </div>
              ))
            )}
          </div>
          
          <div className="flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 text-sm border rounded px-2 py-1"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddComment();
              }}
            />
            <button 
              onClick={handleAddComment}
              className="text-xs bg-primary text-primary-foreground px-3 py-1 rounded"
            >
              Post
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
