import { useState, useEffect } from "react";
import { requirementApi, Requirement, RequirementComment, RequirementCommentReply } from "@/lib/requirementApi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, TrendingUp, Plus, Pencil, Trash2, MessageSquare, Reply, MoreVertical } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RequirementRecommendations } from "@/components/RequirementRecommendations";

export default function RequirementsSection() {
  const [myRequirements, setMyRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRequirement, setSelectedRequirement] = useState<Requirement | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    quantity: "",
    priority: "medium" as "low" | "medium" | "high",
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchMyRequirements();
  }, []);

  const fetchMyRequirements = async () => {
    try {
      setLoading(true);
      const response = await requirementApi.getCustomerRequirements();
      setMyRequirements(response.data?.requirements || []);
    } catch (error) {
      console.error("Failed to fetch my requirements:", error);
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
            priority: formData.priority,
            created_at: new Date().toISOString(),
        });
        toast.success("Requirement posted successfully");
        setIsCreateOpen(false);
        setFormData({ name: "", description: "", quantity: "", priority: "medium" });
        fetchMyRequirements();
    } catch (error) {
        console.error("Failed to create requirement:", error);
        toast.error("Failed to post requirement");
    } finally {
        setCreating(false);
    }
  };

  const handleEditClick = (req: Requirement) => {
    setSelectedRequirement(req);
    setFormData({
      name: req.name,
      description: req.description || "",
      quantity: req.quantity ? req.quantity.toString() : "",
      priority: req.priority || "medium",
    });
    setIsEditOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequirement) return;

    try {
      setCreating(true);
      await requirementApi.updateRequirement(selectedRequirement.id, {
        name: formData.name,
        description: formData.description,
        quantity: formData.quantity ? parseInt(formData.quantity) : undefined,
        priority: formData.priority,
      });
      toast.success("Requirement updated successfully");
      setIsEditOpen(false);
      fetchMyRequirements();
    } catch (error) {
      console.error("Failed to update requirement:", error);
      toast.error("Failed to update requirement");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteClick = (req: Requirement) => {
    setSelectedRequirement(req);
    setIsDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedRequirement) return;

    try {
      await requirementApi.deleteRequirement(selectedRequirement.id);
      toast.success("Requirement deleted successfully");
      setIsDeleteOpen(false);
      fetchMyRequirements();
    } catch (error) {
      console.error("Failed to delete requirement:", error);
      toast.error("Failed to delete requirement");
    }
  };

  const getNewThisWeek = () => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const oneWeekAgoTime = oneWeekAgo.getTime();
    
    return myRequirements.filter(req => {
      const createdAt = new Date(req.created_at).getTime();
      return createdAt > oneWeekAgoTime;
    }).length;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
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
      <RequirementRecommendations />
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Product Requirements</h2>
          <p className="text-muted-foreground">
            Manage your product requirements and requests
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={(open) => {
          setIsCreateOpen(open);
          if (open) {
            // Reset form data when opening create dialog
            setFormData({ name: "", description: "", quantity: "", priority: "medium" });
          }
        }}>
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
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value: "low" | "medium" | "high") => 
                    setFormData({ ...formData, priority: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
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

        {/* Edit Dialog */}
        <Dialog open={isEditOpen} onOpenChange={(open) => {
          setIsEditOpen(open);
          if (!open) {
            // Reset form data when closing edit dialog
            setFormData({ name: "", description: "", quantity: "", priority: "medium" });
            setSelectedRequirement(null);
          }
        }}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Edit Requirement</DialogTitle>
              <DialogDescription>
                Update the details of your requirement.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleUpdate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Product Name</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-quantity">Quantity (Optional)</Label>
                <Input
                  id="edit-quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value: "low" | "medium" | "high") => 
                    setFormData({ ...formData, priority: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="min-h-[120px]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={creating}>
                  {creating ? "Updating..." : "Update Requirement"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your requirement.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-blue-500" />
              Product Requirements
            </CardTitle>
            <CardDescription>Total requirements posted</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{myRequirements.length}</p>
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
          <CardTitle>Product Requirements</CardTitle>
          <CardDescription>Manage your product requirements</CardDescription>
        </CardHeader>
        <CardContent>
          {myRequirements.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ClipboardList className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>You haven't posted any product requirements yet</p>
              <Button variant="link" onClick={() => setIsCreateOpen(true)}>Post one now</Button>
            </div>
          ) : (
            <div className="space-y-4">
              {myRequirements.map((requirement) => (
                <div
                  key={requirement.id}
                  className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium">{requirement.name}</h3>
                    <div className="flex items-center gap-2">
                      {requirement.quantity && (
                        <Badge variant="secondary">Qty: {requirement.quantity}</Badge>
                      )}
                      <Badge variant={
                        requirement.priority === 'high' ? 'destructive' :
                        requirement.priority === 'medium' ? 'default' :
                        'secondary'
                      } className={
                        requirement.priority === 'medium' ? 'bg-yellow-500 hover:bg-yellow-600' : 
                        requirement.priority === 'low' ? 'bg-green-500 hover:bg-green-600' : ''
                      }>
                        {requirement.priority ? requirement.priority.charAt(0).toUpperCase() + requirement.priority.slice(1) : 'Medium'}
                      </Badge>
                      <Button variant="ghost" size="icon" onClick={() => handleEditClick(requirement)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDeleteClick(requirement)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {requirement.description && (
                    <div className="text-sm text-muted-foreground mb-3 whitespace-pre-wrap">
                      {requirement.description}
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs text-muted-foreground mt-4">
                     <span>Posted on {formatDate(requirement.created_at)}</span>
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
  const [comments, setComments] = useState<RequirementComment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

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

  useEffect(() => {
    if (isOpen) {
      fetchComments();
    }
  }, [isOpen]);

  const handleAddComment = async (e?: React.FormEvent) => {
    e?.preventDefault();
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

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <MessageSquare className="h-4 w-4" />
          Comments
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Requirement Comments</DialogTitle>
          <DialogDescription>
            View and post comments for this product requirement.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 mt-4">
          <div className="max-h-[400px] overflow-y-auto space-y-3 p-4 bg-muted/20 rounded-md">
            {loading ? (
              <div className="flex justify-center p-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              </div>
            ) : comments.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No comments yet. Be the first to comment!</p>
            ) : (
              comments.map((comment) => (
                <CommentWithReplies key={comment.id} comment={comment} />
              ))
            )}
          </div>
          
          <form onSubmit={handleAddComment} className="flex gap-2">
            <Input
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1"
            />
            <Button type="submit" size="sm">
              Post
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CommentWithReplies({ comment }: { comment: RequirementComment }) {
  const [replies, setReplies] = useState<RequirementCommentReply[]>([]);
  const [showReplies, setShowReplies] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
 const [loadingReplies, setLoadingReplies] = useState(false);

  const currentUserId = localStorage.getItem("userId");

  const fetchReplies = async () => {
    try {
      setLoadingReplies(true);
      const data = await requirementApi.getRequirementCommentReplies(comment.id);
      setReplies(data || []);
    } catch (error) {
      console.error("Failed to fetch replies:", error);
    } finally {
      setLoadingReplies(false);
    }
  };

  useEffect(() => {
    if (showReplies) {
      fetchReplies();
    }
  }, [showReplies]);

  const handleAddReply = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!replyText.trim()) return;
    try {
      await requirementApi.addRequirementCommentReply(comment.id, replyText);
      setReplyText("");
      fetchReplies();
      toast.success("Reply added");
    } catch (error) {
      toast.error("Failed to add reply");
    }
  };

  const handleEditReply = (reply: RequirementCommentReply) => {
    setEditingReplyId(reply.id);
    setEditText(reply.reply_text);
  };

  const handleUpdateReply = async (replyId: string) => {
    if (!editText.trim()) return;
    try {
      await requirementApi.updateRequirementCommentReply(replyId, editText);
      setEditingReplyId(null);
      setEditText("");
      fetchReplies();
      toast.success("Reply updated");
    } catch (error) {
      toast.error("Failed to update reply");
    }
  };

  const handleDeleteReply = async (replyId: string) => {
    try {
      await requirementApi.deleteRequirementCommentReply(replyId);
      fetchReplies();
      toast.success("Reply deleted");
    } catch (error) {
      toast.error("Failed to delete reply");
    }
  };

  return (
    <div className="bg-background p-3 rounded-lg border shadow-sm">
      <div className="flex justify-between items-start mb-1">
        <span className="font-semibold text-sm">{comment.user_name || 'User'}</span>
        <span className="text-xs text-muted-foreground">
          {new Date(comment.created_at).toLocaleString()}
        </span>
      </div>
      <p className="text-sm mb-2">{comment.comment}</p>
      
      <div className="flex items-center gap-2 mt-2">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs gap-1"
          onClick={() => setShowReplies(!showReplies)}
        >
          <Reply className="h-3 w-3" />
          {showReplies ? "Hide" : "Show"} Replies {replies.length > 0 && `(${replies.length})`}
        </Button>
      </div>

      {showReplies && (
        <div className="mt-3 ml-4 space-y-2 border-l-2 pl-3">
          {loadingReplies ? (
            <div className="flex justify-center p-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            </div>
          ) : (
            <>
              {replies.map((reply) => (
                <div key={reply.id} className="bg-muted/50 p-2 rounded text-sm">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium text-xs">{reply.user_name || 'User'}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {new Date(reply.created_at).toLocaleString()}
                        {reply.updated_at !== reply.created_at && " (edited)"}
                      </span>
                      {reply.user_id === currentUserId && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-5 w-5">
                              <MoreVertical className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditReply(reply)}>
                              <Pencil className="h-3 w-3 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() => handleDeleteReply(reply.id)}
                            >
                              <Trash2 className="h-3 w-3 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                  {editingReplyId === reply.id ? (
                    <div className="flex gap-2 mt-2">
                      <Input
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="h-8 text-sm"
                      />
                      <Button size="sm" className="h-8" onClick={() => handleUpdateReply(reply.id)}>
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8"
                        onClick={() => setEditingReplyId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs">{reply.reply_text}</p>
                  )}
                </div>
              ))}
              <form onSubmit={handleAddReply} className="flex gap-2 mt-2">
                <Input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Add a reply..."
                  className="h-8 text-sm"
                />
                <Button type="submit" size="sm" className="h-8">
                  Reply
                </Button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}
