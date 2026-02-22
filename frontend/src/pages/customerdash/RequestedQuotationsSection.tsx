import { useState, useEffect } from "react";
import { quotationApi, Quotation, QuotationComment } from "@/lib/quotationApi";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  FileText, Clock, CheckCircle, DollarSign, User, Package,
  MapPin, ChevronRight, Send, MessageSquare, X,
} from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

// ─── Detail Sheet for Customers ──────────────────────────────────────────────

interface DetailSheetProps {
  quotation: Quotation | null;
  open: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

function RequestedQuotationDetailSheet({ quotation, open, onClose, onUpdated }: DetailSheetProps) {
  const [comments, setComments] = useState<QuotationComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [sendingComment, setSendingComment] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (quotation && open) {
      fetchComments(quotation.id);
    }
  }, [quotation, open]);

  const fetchComments = async (id: string) => {
    try {
      setLoadingComments(true);
      const res = await quotationApi.getComments(id);
      setComments(res?.data?.comments || res?.comments || []);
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

  const handleStatusUpdate = async (status: "finalised" | "rejected") => {
    if (!quotation) return;
    try {
      setUpdatingStatus(true);
      await quotationApi.updateQuotation(quotation.id, { status });
      toast.success(`Quotation ${status} successfully!`);
      onUpdated();
      onClose();
    } catch {
      toast.error(`Failed to ${status} quotation`);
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
                <p className="text-xs text-muted-foreground">Seller</p>
                <p className="font-medium">{quotation.seller_name || "Unknown"}</p>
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
                <p className="text-xs text-muted-foreground">Requested On</p>
                <p className="font-medium">{formatDateTime(quotation.created_at)}</p>
              </div>
            </div>
            {quotation.total_price != null && (
              <div className="flex items-center gap-2 text-sm col-span-2">
                <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Offered Price</p>
                  <p className="font-semibold text-green-600">
                    {formatCurrency(quotation.total_price)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Customer Action — only show if negotiation */}
          {quotation.status === "negotiation" && (
            <div className="rounded-lg border bg-muted/40 p-4 space-y-3">
              <p className="text-sm font-semibold">Respond to Offer</p>
              <p className="text-xs text-muted-foreground mb-3">
                The seller has offered a total price of <strong>{formatCurrency(quotation.total_price ?? 0)}</strong>. 
                Would you like to accept or reject this offer?
              </p>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleStatusUpdate("finalised")}
                  disabled={updatingStatus}
                  className="bg-green-600 hover:bg-green-700 text-white flex-1"
                >
                  {updatingStatus ? "Processing…" : "Accept Offer"}
                </Button>
                <Button
                  onClick={() => handleStatusUpdate("rejected")}
                  disabled={updatingStatus}
                  variant="outline"
                  className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 flex-1"
                >
                  Reject Offer
                </Button>
              </div>
            </div>
          )}

          {/* Comments */}
          <div className="space-y-3">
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
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {comments.map((c) => (
                  <div key={c.id} className="flex gap-3">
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
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* New message */}
            <div className="flex gap-2 pt-1">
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

export default function RequestedQuotationsSection() {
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
      const response = await quotationApi.getCustomerQuotations();
      const quotationsList: Quotation[] = response?.data?.quotations || response?.quotations || [];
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
      toast.error("Failed to load your requested quotations");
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
        <LoadingSpinner message="Loading your requested quotations..." />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Requested Quotations</h2>
          <p className="text-muted-foreground">View and manage quotations you have requested from sellers</p>
        </div>

        {/* Stats */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-yellow-500" /> Pending
              </CardTitle>
              <CardDescription>Awaiting seller response</CardDescription>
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
              <CardDescription>Sellers have replied</CardDescription>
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
            <CardTitle>All Requested Quotations</CardTitle>
            <CardDescription>Click a row to view details, message the seller, or accept an offer</CardDescription>
          </CardHeader>
          <CardContent>
            {quotations.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No quotation requests yet</p>
                <p className="text-sm mt-2">Quotations you request from sellers will appear here</p>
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
                          · Seller: {q.seller_name || "Unknown"}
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
      <RequestedQuotationDetailSheet
        quotation={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
        onUpdated={fetchQuotations}
      />
    </>
  );
}
