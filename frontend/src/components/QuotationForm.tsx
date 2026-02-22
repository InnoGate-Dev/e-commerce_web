import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Check, Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

import { shopApi, Shop } from "@/lib/shopApi";
import { productApi, Product } from "@/lib/productApi";
import quotationApi from "@/lib/quotationApi";
import LazyImage from "@/components/ui/LazyImage";

interface CartItemState {
  isSelected: boolean;
  quantity: number;
  priceType: 'retail' | 'wholesale';
  requestedPrice?: number;
}

export default function QuotationForm() {
  const { id: shopId } = useParams<{ id: string }>(); // Use shopId from URL
  const navigate = useNavigate();
  
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [sellerId, setSellerId] = useState<string | null>(null); // Track actual seller UUID
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Form State
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [itemStates, setItemStates] = useState<Record<string, CartItemState>>({});

  useEffect(() => {
    if (shopId) {
      fetchData(shopId);
    }
  }, [shopId]);

  const fetchData = async (id: string) => {
    try {
      setLoading(true);
      const [shopData, productsData] = await Promise.all([
        shopApi.getShop(id),
        productApi.getProducts({ shop_id: id, limit: 100 })
      ]);
      setShop(shopData);
      console.log("Fetched shop data:", shopData); // Debug log
      setProducts(productsData.products);
      
      // Derive seller_id from products (reliable) or fall back to shop.seller_id
      const derivedSellerId = productsData.products[0]?.seller_id || shopData.seller_id || null;
      console.log("Derived seller_id:", derivedSellerId); // Debug log
      setSellerId(derivedSellerId);
      
      // Initialize item states
      const initialStates: Record<string, CartItemState> = {};
      productsData.products.forEach(p => {
        initialStates[p.id] = {
          isSelected: false,
          quantity: 1,
          priceType: 'retail',
          requestedPrice: undefined
        };
      });
      setItemStates(initialStates);
    } catch (error) {
      console.error("Failed to load data:", error);
      toast.error("Failed to load shop details");
    } finally {
      setLoading(false);
    }
  };

  const handleItemStateChange = (productId: string, updates: Partial<CartItemState>) => {
    setItemStates(prev => ({
      ...prev,
      [productId]: { ...prev[productId], ...updates }
    }));
  };

  const selectedProducts = products.filter(p => itemStates[p.id]?.isSelected);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopId || !shop) return;

    if (!sellerId) {
      toast.error("Cannot identify seller. Please try again.");
      return;
    }

    if (!subject.trim()) {
      toast.error("Please enter a subject");
      return;
    }
    
    if (selectedProducts.length === 0) {
      toast.error("Please select at least one product");
      return;
    }

    try {
      setSubmitting(true);
      
      // 1. Create Quotation
      const items = selectedProducts.map(p => {
        const state = itemStates[p.id];
        return {
          product_id: p.id,
          quantity: state.quantity || 1,
          price_type: state.priceType,
          requested_price: state.requestedPrice
        };
      });

      const response = await quotationApi.createQuotation({
        seller_id: sellerId,
        items: items,
        subject: subject,
        quo_type: 'initial', // Default to initial
      });
      // Unwrap response - backend may return { success: true, data: {...} } or the object directly
      const quotation = response?.data || response;
      console.log("Quotation created:", quotation);// 2. Add Message as Comment (if provided)
      

      toast.success("Quotation requested successfully!");
      navigate(`/business/${shopId}`); // Redirect back to shop profile
    } catch (error) {
      console.error("Failed to submit quotation:", error);
      toast.error("Failed to send quotation request");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <h1 className="text-2xl font-bold">Shop Not Found</h1>
        <Button onClick={() => navigate("/business")}>Back to Directory</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)} 
          className="pl-0 hover:bg-transparent hover:text-primary transition-colors mb-2"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>

        <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full overflow-hidden border border-gray-200 bg-white shadow-sm">
                 <LazyImage 
                    src={shop.logo || "https://images.unsplash.com/photo-1472851292836-9d47872552f8?auto=format&fit=crop&q=80&w=100"} 
                    alt={shop.shop_name} 
                    className="w-full h-full object-cover" 
                />
            </div>
            <div>
                 <h1 className="text-3xl font-bold text-gray-900">Request Quotation</h1>
                 <p className="text-gray-500">from {shop.shop_name}</p>
            </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* 1. Request Details */}
          <Card className="shadow-sm border-gray-200">
            <CardHeader>
              <CardTitle>Request Details</CardTitle>
              <CardDescription>Tell the seller what you need.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject">Subject <span className="text-red-500">*</span></Label>
                <Input
                  id="subject"
                  placeholder="e.g., Bulk order inquiry for T-Shirts"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={submitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  placeholder="Provide additional details about your request..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="min-h-[120px]"
                  disabled={submitting}
                />
              </div>
            </CardContent>
          </Card>

          {/* 2. Product Selection */}
          <Card className="shadow-sm border-gray-200">
            <CardHeader>
               <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Select Products</CardTitle>
                    <CardDescription>Choose products to include in this quotation ({selectedProducts.length} selected)</CardDescription>
                  </div>
               </div>
            </CardHeader>
            <CardContent>
              {products.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No products available from this shop.</p>
              ) : (
                <div className="space-y-4">
                  {products.map((product) => {
                    const state = itemStates[product.id] || { isSelected: false, quantity: 1, priceType: 'retail' };
                    
                    return (
                      <div 
                        key={product.id} 
                        className={`p-4 rounded-lg border transition-colors ${state.isSelected ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'}`}
                      >
                        <div className="flex items-start gap-4">
                          <Checkbox
                            id={`product-${product.id}`}
                            checked={state.isSelected}
                            onCheckedChange={(checked) => handleItemStateChange(product.id, { isSelected: checked === true })}
                            className="mt-1"
                          />
                          
                          <div className="flex-1">
                            <Label 
                                htmlFor={`product-${product.id}`} 
                                className="font-medium text-base cursor-pointer block mb-1"
                            >
                                {product.name}
                            </Label>
                             <p className="text-sm text-gray-500 mb-2 line-clamp-2">{product.description}</p>
                             
                             <div className="text-sm font-semibold text-gray-700">
                                Listed Prices: Retail: LKR {product.retail_price} | Wholesale: LKR {product.wholesale_price}
                             </div>

                             {state.isSelected && (
                                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                   <div className="space-y-1.5">
                                      <Label className="text-xs text-gray-500">Quantity</Label>
                                      <Input
                                        type="number"
                                        min="1"
                                        value={state.quantity}
                                        onChange={(e) => handleItemStateChange(product.id, { quantity: parseInt(e.target.value) || 1 })}
                                        className="h-9"
                                      />
                                   </div>
                                   <div className="space-y-1.5">
                                      <Label className="text-xs text-gray-500">Price Type</Label>
                                      <Select 
                                        value={state.priceType} 
                                        onValueChange={(val: 'retail' | 'wholesale') => handleItemStateChange(product.id, { priceType: val })}
                                      >
                                        <SelectTrigger className="h-9">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="retail">Retail</SelectItem>
                                          <SelectItem value="wholesale">Wholesale</SelectItem>
                                        </SelectContent>
                                      </Select>
                                   </div>
                                   <div className="space-y-1.5">
                                      <Label className="text-xs text-gray-500">Requested Price (LKR)</Label>
                                      <Input
                                        type="number"
                                        min="0"
                                        placeholder="Optional"
                                        value={state.requestedPrice || ''}
                                        onChange={(e) => handleItemStateChange(product.id, { requestedPrice: e.target.value ? parseFloat(e.target.value) : undefined })}
                                        className="h-9"
                                      />
                                   </div>
                                </div>
                             )}
                          </div>
                          
                          <div className="w-16 h-16 rounded bg-gray-100 flex-shrink-0 overflow-hidden">
                             <LazyImage
                                src={product.images?.[0] || ""}
                                alt={product.name}
                                className="w-full h-full object-cover"
                             />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
          
          <div className="flex justify-end pt-4">
             <Button type="submit" size="lg" disabled={submitting || selectedProducts.length === 0} className="w-full md:w-auto">
                {submitting ? (
                    <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Sending Request...
                    </>
                ) : (
                    <>
                        Send Quotation Request
                        <Check className="w-4 h-4 ml-2" />
                    </>
                )}
             </Button>
          </div>
        </form>
      </div>
    </div>
  );
}