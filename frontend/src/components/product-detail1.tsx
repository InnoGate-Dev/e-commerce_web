"use client";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Star,
  StarHalf,
  ShieldCheck,
  Truck,
  CreditCard,
  RefreshCcw,
  Package,
  ChevronRight,
  Store,
  MessageSquare,
  MinusCircle,
  PlusCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Product } from "@/lib/productApi";

interface ProductDetail1Props {
  className?: string;
  product?: Product;
  onAddToCart?: () => void;
}

const MAX_STARS = 5;

const StarRating = ({ rate, count }: { rate: number; count: number }) => {
  const fullStars = Math.floor(rate);
  const hasHalf = rate % 1 >= 0.5;
  const emptyStars = MAX_STARS - fullStars - (hasHalf ? 1 : 0);
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center">
        {Array.from({ length: fullStars }).map((_, i) => (
          <Star key={`f${i}`} className="w-4 h-4 fill-orange-400 stroke-orange-400" />
        ))}
        {hasHalf && <StarHalf key="half" className="w-4 h-4 fill-orange-400 stroke-orange-400" />}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <Star key={`e${i}`} className="w-4 h-4 fill-gray-200 stroke-gray-300" />
        ))}
      </div>
      <span className="text-sm text-orange-500 font-medium">{rate.toFixed(1)}</span>
      <span className="text-sm text-blue-600 hover:underline cursor-pointer">
        {count} reviews
      </span>
    </div>
  );
};

const TrustBadge = ({ icon: Icon, label }: { icon: any; label: string }) => (
  <div className="flex flex-col items-center gap-1 text-center">
    <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center">
      <Icon className="w-5 h-5 text-orange-500" />
    </div>
    <span className="text-xs text-gray-600 font-medium leading-tight">{label}</span>
  </div>
);

const ProductDetail1 = ({ className, product, onAddToCart }: ProductDetail1Props) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const images =
    product.images && product.images.length > 0
      ? product.images
      : ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"];

  const inStock = product.stock_quantity > 0;
  const hasWholesale =
    product.wholesale_price != null && product.wholesale_price < (product.retail_price ?? Infinity);

  const formatPrice = (val?: number) =>
    val != null
      ? new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR" }).format(val)
      : "—";

  return (
    <section className={cn("bg-white", className)}>
      {/* ─── Main 2-col grid ─── */}
      <div className="container max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* ── LEFT: Image Gallery ── */}
          <div className="space-y-3">
            {/* Main image */}
            <div className="relative aspect-square rounded-xl overflow-hidden border border-gray-100 bg-gray-50 shadow-sm">
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-contain"
              />
              {!inStock && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <span className="text-white font-bold text-2xl bg-red-500 px-6 py-2 rounded-full">
                    Out of Stock
                  </span>
                </div>
              )}
            </div>
            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={cn(
                      "flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all",
                      idx === selectedImage
                        ? "border-orange-500 shadow-md"
                        : "border-gray-200 opacity-70 hover:opacity-100 hover:border-orange-300"
                    )}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── RIGHT: Sticky Info Panel ── */}
          <div className="lg:sticky lg:top-20 lg:self-start space-y-5">
            {/* Category breadcrumb */}
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <span>{product.category_name || "Products"}</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-gray-600">{product.name}</span>
            </div>

            {/* Product name */}
            <h1 className="text-2xl font-bold text-gray-900 leading-tight">{product.name}</h1>

            {/* Rating row */}
            <StarRating
              rate={product.average_rating ?? 0}
              count={product.review_count ?? 0}
            />

            {/* ── Price box ── */}
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl p-4 border border-orange-100 space-y-3">
              {hasWholesale && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Wholesale Price</span>
                  <span className="text-2xl font-bold text-orange-600">
                    {formatPrice(product.wholesale_price)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Retail Price</span>
                <span
                  className={cn(
                    "font-bold",
                    hasWholesale
                      ? "text-lg text-gray-400 line-through"
                      : "text-2xl text-orange-600"
                  )}
                >
                  {formatPrice(product.retail_price)}
                </span>
              </div>
              {hasWholesale && (
                <div className="flex items-center gap-2">
                  <Badge className="bg-orange-500 text-white text-xs">
                    Save{" "}
                    {Math.round(
                      ((product.retail_price! - product.wholesale_price!) /
                        product.retail_price!) *
                        100
                    )}
                    %
                  </Badge>
                  <span className="text-xs text-gray-500">on wholesale orders</span>
                </div>
              )}
            </div>

            {/* Stock & Min Order */}
            <div className="flex flex-wrap items-center gap-3">
              <Badge
                variant={inStock ? "secondary" : "destructive"}
                className={cn(
                  "text-sm px-3 py-1",
                  inStock ? "bg-green-100 text-green-700 hover:bg-green-100" : ""
                )}
              >
                {inStock ? `✓ In Stock (${product.stock_quantity} units)` : "✗ Out of Stock"}
              </Badge>
              <div className="flex items-center gap-1 text-sm text-gray-600">
                <Package className="w-4 h-4 text-orange-400" />
                Min. Order: <span className="font-semibold ml-1">{product.min_order_qty} pcs</span>
              </div>
            </div>

            {/* Qty selector */}
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">Quantity:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQty((q) => Math.max(product.min_order_qty, q - 1))}
                  className="text-gray-500 hover:text-orange-500 transition-colors"
                >
                  <MinusCircle className="w-6 h-6" />
                </button>
                <span className="w-10 text-center font-semibold text-lg">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock_quantity, q + 1))}
                  className="text-gray-500 hover:text-orange-500 transition-colors"
                >
                  <PlusCircle className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* CTAs */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                size="lg"
                className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-base shadow-md hover:shadow-orange-200 transition-all"
                disabled={!inStock}
                onClick={onAddToCart}
              >
                Add to Cart
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-orange-500 text-orange-600 hover:bg-orange-50 font-bold text-base transition-all"
                disabled={!inStock}
              >
                Buy Now
              </Button>
            </div>

            {/* Supplier / Store links */}
            <div className="flex items-center gap-3 pt-1">
              {product.shop_id && (
                <Link
                  to={`/business/${product.shop_id}`}
                  className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors"
                >
                  <Store className="w-4 h-4" />
                  Visit Store: {product.shop_name || "Supplier"}
                </Link>
              )}
              {product.shop_id && (
                <>
                  <span className="text-gray-300">|</span>
                  <Link
                    to={`/business/${product.shop_id}`}
                    className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 hover:underline font-medium"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Contact Supplier
                  </Link>
                </>
              )}
            </div>

            {/* Trust badges */}
            <div className="border border-gray-100 rounded-xl p-4 bg-gray-50/50">
              <div className="grid grid-cols-4 gap-3">
                <TrustBadge icon={ShieldCheck} label="Verified Supplier" />
                <TrustBadge icon={Truck} label="Fast Delivery" />
                <TrustBadge icon={CreditCard} label="Secure Payment" />
                <TrustBadge icon={RefreshCcw} label="Easy Returns" />
              </div>
            </div>
          </div>
        </div>

        {/* ─── Tabbed Details Section ─── */}
        <div className="mt-12">
          <Tabs defaultValue="overview">
            <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 gap-0">
              {["overview", "specifications", "shipping"].map((tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-orange-500 data-[state=active]:text-orange-600 data-[state=active]:shadow-none bg-transparent px-6 py-3 font-semibold capitalize text-gray-500 hover:text-gray-800 transition-colors"
                >
                  {tab === "overview" ? "Overview" : tab === "specifications" ? "Specifications" : "Shipping & Delivery"}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="overview" className="pt-6">
              <div className="prose prose-gray max-w-none text-gray-700 leading-relaxed">
                {product.description ? (
                  <p className="text-base">{product.description}</p>
                ) : (
                  <p className="text-gray-400 italic">No description available for this product.</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="specifications" className="pt-6">
              <div className="rounded-xl border border-gray-100 overflow-hidden">
                {[
                  { label: "Product Name", value: product.name },
                  { label: "Category", value: product.category_name || "General" },
                  { label: "Seller", value: product.seller_name || "—" },
                  { label: "Min. Order Quantity", value: `${product.min_order_qty} pcs` },
                  { label: "Stock Available", value: `${product.stock_quantity} units` },
                  { label: "Retail Price", value: formatPrice(product.retail_price) },
                  ...(hasWholesale
                    ? [{ label: "Wholesale Price", value: formatPrice(product.wholesale_price) }]
                    : []),
                ].map((row, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex items-center px-5 py-3",
                      i % 2 === 0 ? "bg-gray-50" : "bg-white"
                    )}
                  >
                    <span className="w-1/3 text-sm font-semibold text-gray-500">{row.label}</span>
                    <span className="text-sm text-gray-800 font-medium">{row.value}</span>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="shipping" className="pt-6">
              <div className="space-y-4 text-gray-600">
                <div className="flex items-start gap-3 p-4 bg-green-50 rounded-xl border border-green-100">
                  <Truck className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-green-800">Standard Delivery</p>
                    <p className="text-sm">Estimated 3–7 business days after dispatch.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <RefreshCcw className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-blue-800">Easy Returns</p>
                    <p className="text-sm">Return or exchange within 7 days of delivery. Contact the supplier to initiate.</p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  );
};

export { ProductDetail1 };
