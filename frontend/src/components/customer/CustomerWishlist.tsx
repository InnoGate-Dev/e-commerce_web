import React from 'react';
import { Heart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface WishlistItem {
  id: number;
  name: string;
  restaurant: string;
  price: string;
  image: string;
}

interface CustomerWishlistProps {
  wishlistItems: WishlistItem[];
}

const CustomerWishlist: React.FC<CustomerWishlistProps> = ({ wishlistItems }) => {
  const { toast } = useToast();

  return (
    <div className="space-y-8 animate-fade-in">
      <h2 className="text-3xl font-bold text-gray-900">My Wishlist</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {wishlistItems.map((item) => (
          <Card key={item.id} className="hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm border border-gray-100/50">
            <CardContent className="p-6">
              <img src={item.image} alt={item.name} className="w-full h-40 object-cover rounded-xl mb-4" />
              <h3 className="font-bold text-gray-900 mb-1 text-lg">{item.name}</h3>
              <p className="text-gray-600 text-sm mb-4">{item.restaurant}</p>
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-gray-900">{item.price}</span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toast({ title: "Removed from wishlist", description: `${item.name} removed from your wishlist.` })}
                    className="hover:bg-red-50 hover:border-red-200"
                  >
                    <Heart className="w-4 h-4 fill-current text-red-500" />
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => toast({ title: "Added to cart", description: `${item.name} added to your cart.` })}
                    className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white"
                  >
                    Add to Cart
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CustomerWishlist;
