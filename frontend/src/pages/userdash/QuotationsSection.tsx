import { useState, useEffect } from "react";
import { quotationApi, Quotation, QuotationComment, QuotationItem, QuotationCommentReply } from "@/lib/quotationApi";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  FileText, Clock, CheckCircle, DollarSign, User, Package,
  MapPin, ChevronRight, Send, MessageSquare, X,
} from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

// ─── Detail Sheet ────────────────────────────────────────────────────────────

interface DetailSheetProps {
  quotation: Quotation | null;
  open: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

function QuotationDetailSheet({ quotation, open, onClose, onUpdated }: DetailSheetProps) {
  const [items, setItems] = useState<QuotationItem[]>([]);
  const [itemPrices, setItemPrices] = useState<Record<string, string>>({});
  const [loadingItems, setLoadingItems] = useState(false);
  
  const [comments, setComments] = useState<QuotationComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [sendingComment, setSendingComment] = useState(false);
  
  const [replies, setReplies] = useState<Record<string, QuotationCommentReply[]>>({});
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (quotation && open) {
      fetchComments(quotation.id);
      fetchItems(quotation.id);
    }
  }, [quotation, open]);

  const fetchItems = async (id: string) => {
    try {
      setLoadingItems(true);
      const res = await quotationApi.getQuotationItems(id);
      const fetchedItems: QuotationItem[] = res?.items || res?.data?.items || [];
      setItems(fetchedItems);
      
      const prices: Record<string, string> = {};
      fetchedItems.forEach(i => {
         prices[i.id] = (i.final_price || i.offered_price || i.requested_price || 0).toString();
      });
      setItemPrices(prices);
    } catch {
      toast.error("Failed to load quotation items");
    } finally {
      setLoadingItems(false);
    }
  };

  const fetchReplies = async (id: string, commentId: string) => {
    try {
      const res = await quotationApi.getQuotationCommentReplies(id, commentId);
      setReplies(prev => ({ ...prev, [commentId]: res?.replies || res?.data?.replies || [] }));
    } catch {}
  };

  const fetchComments = async (id: string) => {
    try {
      setLoadingComments(true);
      const res = await quotationApi.getComments(id);
      const loadedComments = res?.data?.comments || res?.comments || [];
      setComments(loadedComments);
      loadedComments.forEach((c: QuotationComment) => fetchReplies(id, c.id));
    } catch {
      // comments are optional — silently ignore
    } finally {
      setLoadingComments(false);
    }
  };

  const handleSendComment = async () => {
    if (!quotation || !newComment.trim()) return;
    try {
      setSendingComment(true);
      await quotationApi.addComment(quotation.id, newComment.trim());
      setNewComment("");
      await fetchComments(quotation.id);
      toast.success("Message sent");
    } catch {
      toast.error("Failed to send message");
    } finally {
      setSendingComment(false);
    }
  };

  const handleSendReply = async (commentId: string) => {
    if (!quotation) return;
    const text = replyTexts[commentId];
    if (!text?.trim()) return;
    try {
      await quotationApi.addQuotationCommentReply(quotation.id, commentId, text.trim());
      setReplyTexts(prev => ({ ...prev, [commentId]: "" }));
      setReplyingTo(null);
      fetchReplies(quotation.id, commentId);
      toast.success("Reply sent");
    } catch {
      toast.error("Failed to send reply");
    }
  };

  const handleUpdateItemPrice = async (itemId: string) => {
    if (!quotation) return;
    const price = parseFloat(itemPrices[itemId]);
    if (isNaN(price) || price < 0) return;
    try {
      await quotationApi.updateQuotationItem(quotation.id, itemId, { final_price: price });
      toast.success("Item final price updated");
    } catch {
      toast.error("Failed to update item price");
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!quotation) return;
    try {
      setUpdatingStatus(true);
      const sum = Object.values(itemPrices).reduce((acc, p) => acc + (parseFloat(p) || 0), 0);
      await quotationApi.updateQuotation(quotation.id, {
        total_price: sum > 0 ? sum : quotation.total_price,
        status: newStatus,
      });
      toast.success(`Quotation marked as ${newStatus}`);
      onUpdated();
      onClose();
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
      approved: "bg-blue-100 text-blue-800 border-blue-300",
      negotiation: "bg-orange-100 text-orange-800 border-orange-300",
      finalised: "bg-green-100 text-green-800 border-green-300",
      rejected: "bg-red-100 text-red-800 border-red-300",
    };
    return map[status] || "bg-gray-100 text-gray-800";
  };

  const formatDateTime = (dt: string) =>
    new Date(dt).toLocaleString("en-US", {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });

  if (!quotation) return null;

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto flex flex-col gap-0 p-0">
        {/* Header */}
        <SheetHeader className="px-6 pt-6 pb-4 border-b">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-lg font-bold truncate">
                {quotation.subject || "Quotation Request"}
              </SheetTitle>
              <SheetDescription className="mt-1 flex items-center gap-2">
                <span className="text-xs">
                  {quotation.quo_type === "initial" ? "Initial Quote" : "Custom Quote"}
                </span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(quotation.status)}`}
                >
                  {quotation.status}
                </span>
              </SheetDescription>
            </div>
            <button
              onClick={onClose}
              className="rounded-sm opacity-70 hover:opacity-100 transition-opacity"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Customer</p>
                <p className="font-medium">{quotation.customer_name || "Unknown"}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Package className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Items</p>
                <p className="font-medium">{quotation.item_count ?? "—"} item(s)</p>
              </div>
            </div>
            {quotation.location && (
              <div className="flex items-center gap-2 text-sm col-span-2">
                <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Delivery Location</p>
                  <p className="font-medium">{quotation.location}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm col-span-2">
              <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Received</p>
                <p className="font-medium">{formatDateTime(quotation.created_at)}</p>
              </div>
            </div>
            {quotation.total_price != null && (
              <div className="flex items-center gap-2 text-sm col-span-2">
                <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Quoted Price</p>
                  <p className="font-semibold text-green-600">
                    {formatCurrency(quotation.total_price)}
                  </p>
                </div>
              </div>
            )}
          </div>

  

          {/* Items List */}
          <div className="space-y-3 pt-2">
            <p className="text-sm font-semibold flex items-center gap-2">
              <Package className="h-4 w-4" /> Requested Items
            </p>
            {loadingItems ? (
              <div className="flex justify-center py-2"><LoadingSpinner message="Loading items..." /></div>
            ) : items.length === 0 ? (
              <p className="text-sm text-muted-foreground">No items found.</p>
            ) : (
              <div className="space-y-3">
                {items.map(item => (
                  <div key={item.id} className="border rounded-md p-3 text-sm flex flex-col gap-2 bg-muted/20">
                    <div className="flex justify-between items-start">
                      <p className="font-medium">{item.product_name || 'Product'}</p>
                      <p className="text-xs shrink-0 bg-primary/10 text-primary px-2 py-0.5 rounded">
                        x{item.quantity} ({item.price_type})
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                      <span title="Requested">Req: {formatCurrency(item.requested_price || 0)}</span>
                      <span title="Offered">Off: {formatCurrency(item.offered_price || 0)}</span>
                      {(quotation.status === 'negotiation' || quotation.status === 'finalised') && (
                        <div className="flex items-center gap-2 ml-auto">
                          <span className="font-medium text-foreground">Final:</span>
                          <Input 
                            type="number" 
                            className="h-7 w-20 px-2 text-xs" 
                            value={itemPrices[item.id] || ""} 
                            onChange={(e) => setItemPrices({...itemPrices, [item.id]: e.target.value})}
                          />
                          <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => handleUpdateItemPrice(item.id)}>Save</Button>
                        </div>
                      )}
                      {(quotation.status !== 'negotiation' && quotation.status !== 'finalised') && (
                        <span title="Final">Fin: {formatCurrency(item.final_price || 0)}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Action Bar for Status */}
            <div className="flex flex-wrap items-center gap-2 pt-4 justify-end border-t mt-4">
               {quotation.status === 'pending' && <Button size="sm" onClick={() => handleUpdateStatus('approved')} disabled={updatingStatus}>Approve Request</Button>}
               {quotation.status === 'approved' && <Button size="sm" onClick={() => handleUpdateStatus('negotiation')} disabled={updatingStatus}>Start Negotiation</Button>}
               {quotation.status === 'negotiation' && <Button size="sm" onClick={() => handleUpdateStatus('finalised')} disabled={updatingStatus}>Finalise Quotation</Button>}
               {quotation.status !== 'rejected' && <Button size="sm" variant="destructive" onClick={() => handleUpdateStatus('rejected')} disabled={updatingStatus}>Reject</Button>}
            </div>
          </div>

          {/* Comments */}
          <div className="space-y-3 pt-4 border-t">
            <p className="text-sm font-semibold flex items-center gap-2">
              <MessageSquare className="h-4 w-4" /> Messages
            </p>
            {loadingComments ? (
              <div className="flex justify-center py-4">
                <LoadingSpinner message="Loading messages…" />
              </div>
            ) : comments.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No messages yet. Start the conversation below.
              </p>
            ) : (
              <div className="space-y-4 max-h-80 overflow-y-auto pr-1 pb-4">
                {comments.map((c) => (
                  <div key={c.id} className="space-y-2">
                    {/* Main Comment */}
                    <div className="flex gap-3">
                      <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <User className="h-3.5 w-3.5 text-primary" />
                      </div>
                      <div className="flex-1 bg-muted/50 rounded-lg px-3 py-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold">{c.user_name || "User"}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(c.created_at).toLocaleTimeString("en-US", {
                              hour: "2-digit", minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <p className="text-sm">{c.comment}</p>
                        
                        {/* Reply Button on hover or permanent small text */}
                        <div className="mt-2 text-right">
                           <button onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)} className="text-[11px] text-muted-foreground hover:text-primary transition-colors hover:underline">
                             {replyingTo === c.id ? "Cancel Reply" : "Reply"}
                           </button>
                        </div>
                      </div>
                    </div>
                    {/* Nested Replies */}
                    {(replies[c.id] || []).map(r => (
                      <div key={r.id} className="flex gap-3 ml-8 mt-1">
                        <div className="h-6 w-6 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center shrink-0 border border-border">
                          <span className="text-[10px] font-bold">{r.user_name?.[0]?.toUpperCase() || "U"}</span>
                        </div>
                        <div className="flex-1 bg-secondary/20 rounded-lg px-3 py-1.5 border border-border/50">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-xs font-medium text-foreground">{r.user_name || "User"}</span>
                            <span className="text-[10px] text-muted-foreground">
                              {new Date(r.created_at).toLocaleTimeString("en-US", {
                                hour: "2-digit", minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <p className="text-sm font-light leading-snug">{r.reply_text}</p>
                        </div>
                      </div>
                    ))}
                    
                    {/* Reply Input */}
                    {replyingTo === c.id && (
                      <div className="flex gap-2 ml-8 mt-2 items-center">
                        <Input
                          placeholder="Type a reply..."
                          className="h-8 text-xs flex-1"
                          value={replyTexts[c.id] || ""}
                          onChange={(e) => setReplyTexts({...replyTexts, [c.id]: e.target.value})}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSendReply(c.id);
                          }}
                        />
                        <Button size="sm" className="h-8 px-2" onClick={() => handleSendReply(c.id)}>Reply</Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* New message */}
            <div className="flex gap-2 pt-2 border-t mt-4">
              <Textarea
                placeholder="Type a message…"
                className="min-h-[60px] resize-none flex-1"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendComment();
                  }
                }}
              />
              <Button
                size="icon"
                onClick={handleSendComment}
                disabled={sendingComment || !newComment.trim()}
                className="self-end"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ─── Main Section ─────────────────────────────────────────────────────────────

export default function QuotationsSection() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Quotation | null>(null);
  const [stats, setStats] = useState({ pending: 0, negotiation: 0, finalised: 0 });

  useEffect(() => {
    fetchQuotations();
  }, []);

  const fetchQuotations = async () => {
    try {
      setLoading(true);
      const response = await quotationApi.getSellerQuotations();
      const quotationsList: Quotation[] = response?.data?.quotations || [];
      setQuotations(quotationsList);

      const s = quotationsList.reduce(
        (acc: typeof stats, q: Quotation) => {
          if (q.status === "pending" || q.status === "approved") acc.pending++;
          else if (q.status === "negotiation") acc.negotiation++;
          else if (q.status === "finalised") acc.finalised++;
          return acc;
        },
        { pending: 0, negotiation: 0, finalised: 0 }
      );
      setStats(s);
    } catch {
      toast.error("Failed to load quotations");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
      pending: "bg-yellow-500",
      approved: "bg-blue-500",
      negotiation: "bg-orange-500",
      finalised: "bg-green-500",
      rejected: "bg-red-500",
    };
    return map[status] || "bg-gray-500";
  };

  const formatDate = (dt: string) =>
    new Date(dt).toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
    });

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <LoadingSpinner message="Loading quotations..." />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Quotation Requests</h2>
          <p className="text-muted-foreground">Manage your quotation requests and offers</p>
        </div>

        {/* Stats */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-yellow-500" /> Pending/Approved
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
                <FileText className="h-5 w-5 text-orange-500" /> Negotiation
              </CardTitle>
              <CardDescription>Active negotiations</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.negotiation}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" /> Finalised
              </CardTitle>
              <CardDescription>Completed deals</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.finalised}</p>
            </CardContent>
          </Card>
        </div>

        {/* List */}
        <Card>
          <CardHeader>
            <CardTitle>All Quotations</CardTitle>
            <CardDescription>Click a row to view details and respond</CardDescription>
          </CardHeader>
          <CardContent>
            {quotations.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No quotation requests yet</p>
                <p className="text-sm mt-2">Quotations will appear here when customers request them</p>
              </div>
            ) : (
              <div className="divide-y">
                {quotations.map((q) => (
                  <button
                    key={q.id}
                    onClick={() => setSelected(q)}
                    className="w-full flex items-center justify-between px-4 py-4 hover:bg-muted/50 transition-colors text-left group"
                  >
                    {/* Left */}
                    <div className="flex-1 min-w-0 pr-4">
                      {/* Subject */}
                      <p className="font-semibold truncate text-sm">
                        {q.subject || "(No subject)"}
                      </p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <Badge className={`${getStatusColor(q.status)} text-white text-xs`} variant="secondary">
                          {q.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {q.quo_type === "initial" ? "Initial Quote" : "Custom Quote"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          · {q.customer_name || "Unknown customer"}
                        </span>
                        {q.item_count && (
                          <span className="text-xs text-muted-foreground">
                            · {q.item_count} item{q.item_count > 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right */}
                    <div className="flex items-center gap-3 shrink-0">
                      {q.total_price != null && (
                        <p className="text-sm font-semibold text-green-600 flex items-center gap-0.5">
                          <DollarSign className="h-3.5 w-3.5" />
                          {formatCurrency(q.total_price)}
                        </p>
                      )}
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">{formatDate(q.created_at)}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detail Sheet */}
      <QuotationDetailSheet
        quotation={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
        onUpdated={fetchQuotations}
      />
    </>
  );
}
