import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { searchApi, ProductSearchResult, ShopSearchResult } from "@/lib/searchApi";
import { Requirement } from "@/lib/requirementApi";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Package, Store, FileText, Search as SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalSearch() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get("q") || "";
  
  const [products, setProducts] = useState<ProductSearchResult[]>([]);
  const [shops, setShops] = useState<ShopSearchResult[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query) {
      performSearch();
    }
  }, [query]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const [prodRes, shopRes, reqRes] = await Promise.all([
        searchApi.searchProducts(query),
        searchApi.searchShops(query),
        searchApi.searchRequirements(query)
      ]);

      setProducts(prodRes.results || []);
      setShops(shopRes.results || []);
      setRequirements(reqRes.results || []);
    } catch (error) {
      console.error("Global search failed", error);
    } finally {
      setLoading(false);
    }
  };

  const totalResults = products.length + shops.length + requirements.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Search Results</h1>
        <p className="text-muted-foreground">
          Found {totalResults} results for "<span className="font-medium text-foreground">{query}</span>"
        </p>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="mb-8">
          <TabsTrigger value="all">All ({totalResults})</TabsTrigger>
          <TabsTrigger value="products">Products ({products.length})</TabsTrigger>
          <TabsTrigger value="shops">Businesses ({shops.length})</TabsTrigger>
          <TabsTrigger value="requirements">Requirements ({requirements.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-8">
          {/* Products Section in All */}
          {products.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Package className="h-5 w-5" /> Products
                </h2>
                <Button variant="link" onClick={() => document.getElementById("tab-products")?.click()}>View All</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.slice(0, 3).map(product => (
                  <ProductCard key={product.id} product={product} navigate={navigate} />
                ))}
              </div>
            </section>
          )}

          {/* Shops Section in All */}
          {shops.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Store className="h-5 w-5" /> Businesses
                </h2>
                <Button variant="link" onClick={() => document.getElementById("tab-shops")?.click()}>View All</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {shops.slice(0, 3).map(shop => (
                  <ShopCard key={shop.id} shop={shop} navigate={navigate} />
                ))}
              </div>
            </section>
          )}

           {/* Requirements Section in All */}
           {requirements.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <FileText className="h-5 w-5" /> Requirements
                </h2>
                <Button variant="link" onClick={() => document.getElementById("tab-requirements")?.click()}>View All</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {requirements.slice(0, 3).map(req => (
                  <RequirementCard key={req.id} req={req} />
                ))}
              </div>
            </section>
          )}

          {totalResults === 0 && (
             <div className="text-center py-12">
             <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
               <SearchIcon className="h-8 w-8 text-muted-foreground" />
             </div>
             <h3 className="text-lg font-semibold mb-2">No results found</h3>
             <p className="text-muted-foreground">
               We couldn't find anything matching "{query}". Try different keywords.
             </p>
           </div>
          )}
        </TabsContent>

        <TabsContent value="products">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {products.map(product => (
              <ProductCard key={product.id} product={product} navigate={navigate} />
            ))}
          </div>
          {products.length === 0 && <p className="text-muted-foreground text-center py-8">No products found.</p>}
        </TabsContent>

        <TabsContent value="shops">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shops.map(shop => (
              <ShopCard key={shop.id} shop={shop} navigate={navigate} />
            ))}
          </div>
          {shops.length === 0 && <p className="text-muted-foreground text-center py-8">No businesses found.</p>}
        </TabsContent>

        <TabsContent value="requirements">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {requirements.map(req => (
              <RequirementCard key={req.id} req={req} />
            ))}
          </div>
          {requirements.length === 0 && <p className="text-muted-foreground text-center py-8">No requirements found.</p>}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ProductCard({ product, navigate }: { product: ProductSearchResult, navigate: any }) {
  return (
    <Card 
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => navigate(`/product/${product.id}`)}
    >
      <div className="aspect-video relative bg-muted overflow-hidden rounded-t-lg">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="object-cover w-full h-full" />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <Package className="h-8 w-8" />
          </div>
        )}
      </div>
      <CardHeader className="p-4">
        <Badge variant="outline" className="w-fit mb-2">Product</Badge>
        <CardTitle className="text-lg line-clamp-1">{product.name}</CardTitle>
        <p className="text-sm font-semibold mt-1">${product.price.toFixed(2)}</p>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
      </CardContent>
    </Card>
  );
}

function ShopCard({ shop, navigate }: { shop: ShopSearchResult, navigate: any }) {
  return (
    <Card 
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => navigate(`/shop/${shop.id}`)} 
    >
      <CardHeader className="p-4">
        <Badge variant="secondary" className="w-fit mb-2">Business</Badge>
        <CardTitle className="text-lg">{shop.name}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="text-sm text-muted-foreground line-clamp-3">{shop.description}</p>
      </CardContent>
    </Card>
  );
}

function RequirementCard({ req }: { req: Requirement }) {
  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow">
      <CardHeader className="p-4">
         <Badge variant="outline" className="w-fit mb-2 bg-blue-50 text-blue-700 border-blue-200">Requirement</Badge>
        <CardTitle className="text-lg">{req.name}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="text-sm text-muted-foreground line-clamp-3">{req.description}</p>
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
           <span>Qty: {req.quantity || 'N/A'}</span>
        </div>
      </CardContent>
    </Card>
  );
}
