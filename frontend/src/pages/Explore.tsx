import { useState, useMemo } from "react";
import { 
  Search, 
  Filter, 
  Grid3x3, 
  Table as TableIcon, 
  X, 
  Heart,
  Eye,
  Sparkles,
  TrendingDown,
  ShoppingCart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface Product {
  id: string;
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  inStock: boolean;
  priceDrop?: boolean;
  category: string;
}

// All products combined
const allProducts: Product[] = [
  {
    id: "promo-1",
    name: "Wireless Noise-Canceling Headphones",
    image: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/ecommerce/electronics/Modern-White-Headphones-1.png",
    price: 249.99,
    originalPrice: 299.99,
    inStock: true,
    priceDrop: true,
    category: "Electronics"
  },
  {
    id: "promo-2",
    name: "Gold Hoop Earrings",
    image: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/ecommerce/accessories/Elegant-Gold-Earrings-1.png",
    price: 79.0,
    originalPrice: 99.0,
    inStock: true,
    priceDrop: true,
    category: "Accessories"
  },
  {
    id: "partner-1",
    name: "Premium Leather Crossbody Bag",
    image: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/ecommerce/clothes/maroon-leather-handbag.png",
    price: 189.0,
    inStock: true,
    category: "Fashion"
  },
  {
    id: "partner-2",
    name: "Minimalist Watch",
    image: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/ecommerce/accessories/Elegant-Watch-on-Womans-Wrist-1.png",
    price: 195.0,
    inStock: true,
    category: "Accessories"
  },
  {
    id: "electronics-1",
    name: "Wireless Bluetooth Speaker",
    image: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/ecommerce/electronics/Modern-White-Headphones-1.png",
    price: 149.99,
    inStock: true,
    category: "Electronics"
  },
  {
    id: "fashion-1",
    name: "Classic Wool Blend Coat",
    image: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/ecommerce/clothes/Young-Man-in-White-Hoodie-1.png",
    price: 329.0,
    inStock: false,
    category: "Fashion"
  },
  {
    id: "fashion-2",
    name: "Oversized Cotton Hoodie",
    image: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/ecommerce/clothes/black-hoodie-against-light-background.png",
    price: 65.0,
    inStock: true,
    category: "Fashion"
  },
];

// Skeleton Component for Loading State
const ProductCardSkeleton = () => (
  <div className="group relative overflow-hidden rounded-xl border bg-card p-4 animate-pulse">
    <div className="aspect-square bg-muted rounded-lg mb-4" />
    <div className="h-4 bg-muted rounded w-20 mb-3" />
    <div className="h-5 bg-muted rounded w-3/4 mb-2" />
    <div className="h-6 bg-muted rounded w-24 mb-4" />
    <div className="h-10 bg-muted rounded w-full" />
  </div>
);

const Explore = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<string>("all");
  const [priceSort, setPriceSort] = useState<string>("none");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [isLoading, setIsLoading] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  // Get unique categories
  const categories = useMemo(() => {
    const cats = Array.from(new Set(allProducts.map(p => p.category)));
    return cats;
  }, []);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = allProducts;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    // Stock filter
    if (stockFilter === "in-stock") {
      filtered = filtered.filter(product => product.inStock);
    } else if (stockFilter === "out-of-stock") {
      filtered = filtered.filter(product => !product.inStock);
    }

    // Price sorting
    if (priceSort === "low-to-high") {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (priceSort === "high-to-low") {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    }

    return filtered;
  }, [searchQuery, selectedCategory, stockFilter, priceSort]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setStockFilter("all");
    setPriceSort("none");
  };

  const toggleFavorite = (productId: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(productId)) {
        newFavorites.delete(productId);
      } else {
        newFavorites.add(productId);
      }
      return newFavorites;
    });
  };

  const hasActiveFilters = searchQuery || selectedCategory !== "all" || stockFilter !== "all" || priceSort !== "none";

  const activeFiltersDisplay = [];
  if (searchQuery) activeFiltersDisplay.push({ label: `Search: "${searchQuery}"`, clear: () => setSearchQuery("") });
  if (selectedCategory !== "all") activeFiltersDisplay.push({ label: `Category: ${selectedCategory}`, clear: () => setSelectedCategory("all") });
  if (stockFilter !== "all") activeFiltersDisplay.push({ label: `Stock: ${stockFilter}`, clear: () => setStockFilter("all") });
  if (priceSort !== "none") activeFiltersDisplay.push({ label: `Sort: ${priceSort}`, clear: () => setPriceSort("none") });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Enhanced Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/80 py-16 md:py-24">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse delay-1000" />
        </div>
        
        <div className="container max-w-7xl relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-8 w-8 text-primary-foreground animate-pulse" />
            <Badge variant="secondary" className="bg-white/20 text-primary-foreground border-white/30 backdrop-blur-sm">
              Premium Collection
            </Badge>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4 text-primary-foreground">
            Explore Products
          </h1>
          <p className="text-lg md:text-xl text-primary-foreground/90 max-w-2xl">
            Discover amazing products from various categories, exclusive promotions, and trusted partners
          </p>
        </div>

        {/* Decorative Bottom Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <path d="M0 48h1440V0c-240 48-480 48-720 24C480 0 240 0 0 24v24z" fill="hsl(var(--background))" />
          </svg>
        </div>
      </section>

      {/* Enhanced Search and Filter Section */}
      <div className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-40 shadow-lg">
        <div className="container max-w-7xl py-6">
          {/* Search Bar */}
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search products by name or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 text-base border-2 focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
                className="h-12 w-12 transition-all hover:scale-105"
              >
                <Grid3x3 className="h-5 w-5" />
              </Button>
              <Button
                variant={viewMode === "table" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("table")}
                className="h-12 w-12 transition-all hover:scale-105"
              >
                <TableIcon className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center flex-wrap">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-semibold">Filters:</span>
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-[180px] border-2">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger className="w-[180px] border-2">
                <SelectValue placeholder="Stock Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stock</SelectItem>
                <SelectItem value="in-stock">In Stock</SelectItem>
                <SelectItem value="out-of-stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priceSort} onValueChange={setPriceSort}>
              <SelectTrigger className="w-[180px] border-2">
                <SelectValue placeholder="Sort by Price" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Sorting</SelectItem>
                <SelectItem value="low-to-high">Price: Low to High</SelectItem>
                <SelectItem value="high-to-low">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="hover:bg-destructive/10 hover:text-destructive">
                <X className="h-4 w-4 mr-2" />
                Clear All
              </Button>
            )}
          </div>

          {/* Active Filter Chips */}
          {activeFiltersDisplay.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {activeFiltersDisplay.map((filter, idx) => (
                <Badge 
                  key={idx} 
                  variant="secondary" 
                  className="pl-3 pr-1 py-1 cursor-pointer hover:bg-secondary/80 transition-colors group"
                  onClick={filter.clear}
                >
                  <span className="mr-1">{filter.label}</span>
                  <X className="h-3 w-3 ml-1 group-hover:text-destructive transition-colors" />
                </Badge>
              ))}
            </div>
          )}

          {/* Results count */}
          <div className="mt-4 flex items-center gap-2">
            <div className="h-1 w-1 rounded-full bg-primary animate-pulse" />
            <p className="text-sm font-medium text-muted-foreground">
              Showing <span className="text-foreground font-semibold">{filteredProducts.length}</span> of <span className="text-foreground font-semibold">{allProducts.length}</span> products
            </p>
          </div>
        </div>
      </div>

      {/* Products Display */}
      <div className="container max-w-7xl py-8 md:py-12">
        {isLoading ? (
          // Loading Skeletons
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          // Enhanced Empty State
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
              <Search className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-semibold mb-2">No products found</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              We couldn't find any products matching your criteria. Try adjusting your filters or search terms.
            </p>
            <Button onClick={clearFilters} size="lg" className="gap-2">
              <X className="h-4 w-4" />
              Clear all filters
            </Button>
          </div>
        ) : viewMode === "grid" ? (
          // Enhanced Grid View
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product, index) => (
              <div 
                key={product.id}
                className="group relative overflow-hidden rounded-xl border-2 border-border/50 bg-card p-4 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 animate-in fade-in-0 slide-in-from-bottom-4"
                style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'backwards' }}
              >
                {/* Product Image */}
                <div className="relative aspect-square bg-gradient-to-br from-muted to-muted/50 rounded-lg mb-4 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className={cn(
                      "size-full object-cover transition-all duration-500 group-hover:scale-110",
                      !product.inStock && "opacity-50 grayscale"
                    )}
                  />
                  
                  {/* Overlay with Quick Actions */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                    <Button
                      size="icon"
                      variant="secondary"
                      className="rounded-full bg-white/90 hover:bg-white hover:scale-110 transition-all"
                      onClick={() => setQuickViewProduct(product)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="secondary"
                      className={cn(
                        "rounded-full bg-white/90 hover:bg-white hover:scale-110 transition-all",
                        favorites.has(product.id) && "bg-red-50 text-red-500"
                      )}
                      onClick={() => toggleFavorite(product.id)}
                    >
                      <Heart className={cn("h-4 w-4", favorites.has(product.id) && "fill-current")} />
                    </Button>
                  </div>
                </div>
                
                {/* Top Corner Badges */}
                <div className="absolute top-6 left-6 flex flex-col gap-2 z-10">
                  {product.priceDrop && (
                    <Badge className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 shadow-lg border-0 gap-1">
                      <TrendingDown className="h-3 w-3" />
                      Price Drop
                    </Badge>
                  )}
                  {!product.inStock && (
                    <Badge variant="secondary" className="shadow-lg">Out of Stock</Badge>
                  )}
                </div>

                {/* Product Info */}
                <div className="space-y-3">
                  <Badge variant="outline" className="text-xs font-medium">
                    {product.category}
                  </Badge>
                  
                  <h3 className="font-semibold leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                    {product.name}
                  </h3>
                  
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold">
                      ${product.price.toFixed(2)}
                    </span>
                    {product.originalPrice && (
                      <div className="flex flex-col">
                        <span className="text-sm text-muted-foreground line-through">
                          ${product.originalPrice.toFixed(2)}
                        </span>
                        <span className="text-xs font-semibold text-emerald-600">
                          Save ${(product.originalPrice - product.price).toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <Button 
                    className="w-full gap-2 group/btn" 
                    disabled={!product.inStock}
                    variant={product.inStock ? "default" : "secondary"}
                  >
                    {product.inStock ? (
                      <>
                        <ShoppingCart className="h-4 w-4 group-hover/btn:animate-bounce" />
                        Add to Cart
                      </>
                    ) : (
                      "Out of Stock"
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Enhanced Table View
          <div className="rounded-xl border-2 border-border/50 overflow-hidden shadow-xl">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="hover:bg-muted/50">
                  <TableHead className="w-[100px] font-semibold">Image</TableHead>
                  <TableHead className="font-semibold">Product Name</TableHead>
                  <TableHead className="font-semibold">Category</TableHead>
                  <TableHead className="font-semibold">Price</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="text-right font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow key={product.id} className="group hover:bg-muted/30 transition-colors">
                    <TableCell>
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted ring-2 ring-transparent group-hover:ring-primary/20 transition-all">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <span className="group-hover:text-primary transition-colors">{product.name}</span>
                        {product.priceDrop && (
                          <Badge className="bg-gradient-to-r from-emerald-600 to-emerald-500 gap-1 text-xs">
                            <TrendingDown className="h-3 w-3" />
                            Deal
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-medium">{product.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-lg">${product.price.toFixed(2)}</span>
                        {product.originalPrice && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground line-through">
                              ${product.originalPrice.toFixed(2)}
                            </span>
                            <span className="text-xs font-semibold text-emerald-600">
                              Save ${(product.originalPrice - product.price).toFixed(2)}
                            </span>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {product.inStock ? (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 font-medium">
                          ✓ In Stock
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="font-medium">Out of Stock</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          size="icon" 
                          variant="ghost"
                          className="hover:bg-primary/10 hover:text-primary"
                          onClick={() => setQuickViewProduct(product)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          disabled={!product.inStock}
                          className="gap-2"
                        >
                          {product.inStock ? (
                            <>
                              <ShoppingCart className="h-4 w-4" />
                              Add to Cart
                            </>
                          ) : (
                            "Unavailable"
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Quick View Modal */}
      <Dialog open={!!quickViewProduct} onOpenChange={() => setQuickViewProduct(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">Quick View</DialogTitle>
            <DialogDescription>Product details and information</DialogDescription>
          </DialogHeader>
          {quickViewProduct && (
            <div className="grid md:grid-cols-2 gap-6 py-4">
              <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                <img
                  src={quickViewProduct.image}
                  alt={quickViewProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-4">
                <div>
                  <Badge variant="outline" className="mb-2">{quickViewProduct.category}</Badge>
                  <h3 className="text-2xl font-bold mb-2">{quickViewProduct.name}</h3>
                  {quickViewProduct.priceDrop && (
                    <Badge className="bg-gradient-to-r from-emerald-600 to-emerald-500 gap-1">
                      <TrendingDown className="h-3 w-3" />
                      Special Price Drop
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold">${quickViewProduct.price.toFixed(2)}</span>
                  {quickViewProduct.originalPrice && (
                    <div className="flex flex-col">
                      <span className="text-lg text-muted-foreground line-through">
                        ${quickViewProduct.originalPrice.toFixed(2)}
                      </span>
                      <span className="text-sm font-semibold text-emerald-600">
                        Save ${(quickViewProduct.originalPrice - quickViewProduct.price).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-sm font-medium">Status:</span>
                    {quickViewProduct.inStock ? (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        ✓ In Stock
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Out of Stock</Badge>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      className="flex-1 gap-2" 
                      disabled={!quickViewProduct.inStock}
                      size="lg"
                    >
                      {quickViewProduct.inStock ? (
                        <>
                          <ShoppingCart className="h-5 w-5" />
                          Add to Cart
                        </>
                      ) : (
                        "Out of Stock"
                      )}
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className={cn(
                        favorites.has(quickViewProduct.id) && "bg-red-50 text-red-500 border-red-200"
                      )}
                      onClick={() => toggleFavorite(quickViewProduct.id)}
                    >
                      <Heart className={cn("h-5 w-5", favorites.has(quickViewProduct.id) && "fill-current")} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Explore;
