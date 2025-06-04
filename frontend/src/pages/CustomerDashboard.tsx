import React, { useState } from 'react';
import { 
  ShoppingCart, 
  Heart, 
  User, 
  MapPin, 
  CreditCard,
  Clock,
  Package,
  Star,
  Edit,
  Eye,
  Download,
  Plus,
  Trash2,
  LogOut,
  Save
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

const CustomerDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    toast({
      title: "Logged out successfully",
      description: "You have been logged out of your account.",
    });
    navigate('/login');
  };

  const handleContinueShopping = () => {
    navigate('/');
  };

  const handleOrderAction = (action: string, orderId: string) => {
    toast({
      title: `${action} successful`,
      description: `${action} completed for order ${orderId}.`,
    });
  };

  const handleAddressAction = (action: string, type: string) => {
    toast({
      title: `${action} address`,
      description: `${type} address has been ${action.toLowerCase()}d.`,
    });
  };

  const handlePaymentAction = (action: string, cardType: string) => {
    toast({
      title: `${action} payment method`,
      description: `${cardType} card has been ${action.toLowerCase()}d.`,
    });
  };

  const handleProfileUpdate = () => {
    toast({
      title: "Profile updated",
      description: "Your profile information has been saved successfully.",
    });
  };

  const recentOrders = [
    { 
      id: '#ORD-001', 
      date: '2024-01-15', 
      restaurant: 'Pizza Palace', 
      items: 'Margherita Pizza, Caesar Salad',
      amount: '$32.50', 
      status: 'Delivered',
      rating: 5
    },
    { 
      id: '#ORD-002', 
      date: '2024-01-14', 
      restaurant: 'Burger Hub', 
      items: 'Chicken Burger, Fries',
      amount: '$18.75', 
      status: 'Delivered',
      rating: 4
    },
    { 
      id: '#ORD-003', 
      date: '2024-01-13', 
      restaurant: 'Sushi Express', 
      items: 'California Roll, Miso Soup',
      amount: '$24.99', 
      status: 'In Transit',
      rating: null
    }
  ];

  const wishlistItems = [
    {
      id: 1,
      name: 'Truffle Pasta',
      restaurant: 'Italian Bistro',
      price: '$28.99',
      image: 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=100&h=100&fit=crop'
    },
    {
      id: 2,
      name: 'Salmon Teriyaki',
      restaurant: 'Tokyo Grill',
      price: '$22.50',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=100&h=100&fit=crop'
    }
  ];

  const stats = [
    { title: 'Total Orders', value: '47', icon: ShoppingCart, color: 'blue' },
    { title: 'Favorite Items', value: '12', icon: Heart, color: 'red' },
    { title: 'Money Saved', value: '$89.50', icon: CreditCard, color: 'green' },
    { title: 'Reviews Given', value: '23', icon: Star, color: 'yellow' }
  ];

  const addresses = [
    {
      id: 1,
      type: 'Home',
      address: '123 Main Street, Apt 4B',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      isDefault: true
    },
    {
      id: 2,
      type: 'Work',
      address: '456 Business Ave, Suite 200',
      city: 'New York',
      state: 'NY',
      zipCode: '10002',
      isDefault: false
    }
  ];

  const paymentMethods = [
    {
      id: 1,
      type: 'Visa',
      last4: '4242',
      expiryMonth: '12',
      expiryYear: '2025',
      isDefault: true
    },
    {
      id: 2,
      type: 'Mastercard',
      last4: '8888',
      expiryMonth: '08',
      expiryYear: '2026',
      isDefault: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-200/50 sticky top-0 z-50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                My Account
              </h1>
              <p className="text-gray-600 mt-1">Welcome back, John! Manage your preferences.</p>
            </div>
            <div className="flex gap-3">
              <Button 
                onClick={handleContinueShopping}
                className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white shadow-lg"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Continue Shopping
              </Button>
              <Button 
                variant="outline" 
                onClick={handleLogout}
                className="text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-200 transition-all duration-200"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-72 bg-white/90 backdrop-blur-sm shadow-xl border-r border-gray-200/50 h-[calc(100vh-80px)]">
          <nav className="p-6">
            <div className="space-y-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === 'overview' 
                    ? 'bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Package className="w-5 h-5" />
                <span className="font-medium">Overview</span>
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === 'orders' 
                    ? 'bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Clock className="w-5 h-5" />
                <span className="font-medium">Order History</span>
              </button>
              <button
                onClick={() => setActiveTab('wishlist')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === 'wishlist' 
                    ? 'bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Heart className="w-5 h-5" />
                <span className="font-medium">Wishlist</span>
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === 'profile' 
                    ? 'bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="font-medium">Profile</span>
              </button>
              <button
                onClick={() => setActiveTab('addresses')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === 'addresses' 
                    ? 'bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <MapPin className="w-5 h-5" />
                <span className="font-medium">Addresses</span>
              </button>
              <button
                onClick={() => setActiveTab('payments')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === 'payments' 
                    ? 'bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <CreditCard className="w-5 h-5" />
                <span className="font-medium">Payment Methods</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fade-in">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                  <Card key={index} className="hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm border border-gray-100/50">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className={`p-4 rounded-xl bg-gradient-to-r ${
                          stat.color === 'blue' ? 'from-blue-100 to-blue-200' :
                          stat.color === 'red' ? 'from-red-100 to-red-200' :
                          stat.color === 'green' ? 'from-green-100 to-green-200' :
                          'from-yellow-100 to-yellow-200'
                        }`}>
                          <stat.icon className={`w-6 h-6 ${
                            stat.color === 'blue' ? 'text-blue-600' :
                            stat.color === 'red' ? 'text-red-600' :
                            stat.color === 'green' ? 'text-green-600' :
                            'text-yellow-600'
                          }`} />
                        </div>
                      </div>
                      <h3 className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</h3>
                      <p className="text-gray-600 font-medium">{stat.title}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Recent Orders */}
              <Card className="bg-white/80 backdrop-blur-sm border border-gray-100/50">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-gray-900">Recent Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentOrders.slice(0, 3).map((order, index) => (
                      <div key={index} className="flex items-center justify-between p-5 bg-gray-50/50 rounded-xl hover:bg-gray-100/50 transition-colors duration-200">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{order.id}</p>
                          <p className="text-sm text-gray-600">{order.restaurant} • {order.date}</p>
                          <p className="text-sm text-gray-500">{order.items}</p>
                        </div>
                        <div className="text-right flex items-center gap-4">
                          <div>
                            <p className="font-bold text-gray-900">{order.amount}</p>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                              order.status === 'In Transit' ? 'bg-blue-100 text-blue-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleOrderAction('View', order.id)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-8 animate-fade-in">
              <h2 className="text-3xl font-bold text-gray-900">Order History</h2>
              <div className="space-y-6">
                {recentOrders.map((order, index) => (
                  <Card key={index} className="hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm border border-gray-100/50">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-2">
                            <h3 className="font-semibold text-gray-900">{order.id}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                              order.status === 'In Transit' ? 'bg-blue-100 text-blue-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                          <p className="text-gray-600">{order.restaurant}</p>
                          <p className="text-sm text-gray-500">{order.items}</p>
                          <p className="text-sm text-gray-500">{order.date}</p>
                          {order.rating && (
                            <div className="flex items-center mt-2">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`w-4 h-4 ${i < order.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-gray-900 mb-2">{order.amount}</p>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="sm">
                              <Download className="w-4 h-4" />
                            </Button>
                            {order.status === 'Delivered' && !order.rating && (
                              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                                Rate Order
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'wishlist' && (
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
          )}

          {activeTab === 'profile' && (
            <div className="max-w-4xl animate-fade-in">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Profile Settings</h2>
              <Card className="bg-white/80 backdrop-blur-sm border border-gray-100/50">
                <CardContent className="p-8">
                  <form className="space-y-8">
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="firstName" className="text-sm font-medium text-gray-700">First Name</Label>
                        <Input id="firstName" defaultValue="John" className="mt-2 h-12" />
                      </div>
                      <div>
                        <Label htmlFor="lastName" className="text-sm font-medium text-gray-700">Last Name</Label>
                        <Input id="lastName" defaultValue="Doe" className="mt-2 h-12" />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</Label>
                      <Input id="email" type="email" defaultValue="john.doe@example.com" className="mt-2 h-12" />
                    </div>

                    <div>
                      <Label htmlFor="phone" className="text-sm font-medium text-gray-700">Phone Number</Label>
                      <Input id="phone" defaultValue="+1 (555) 123-4567" className="mt-2 h-12" />
                    </div>

                    <div>
                      <Label htmlFor="birthdate" className="text-sm font-medium text-gray-700">Date of Birth</Label>
                      <Input id="birthdate" type="date" defaultValue="1990-01-01" className="mt-2 h-12" />
                    </div>

                    <div className="flex gap-4 pt-6">
                      <Button 
                        type="button"
                        onClick={handleProfileUpdate}
                        className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white h-12 px-8"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Update Profile
                      </Button>
                      <Button variant="outline" className="h-12 px-8">Cancel</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold text-gray-900">My Addresses</h2>
                <Button 
                  onClick={() => handleAddressAction('Add', 'New')}
                  className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white shadow-lg"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Address
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {addresses.map((address) => (
                  <Card key={address.id} className="hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm border border-gray-100/50">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-purple-100 rounded-xl">
                            <MapPin className="w-6 h-6 text-purple-600" />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg">{address.type}</h3>
                            {address.isDefault && (
                              <span className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                                Default
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleAddressAction('Edit', address.type)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleAddressAction('Delete', address.type)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="text-gray-600 space-y-2 mb-4">
                        <p className="font-medium">{address.address}</p>
                        <p>{address.city}, {address.state} {address.zipCode}</p>
                      </div>
                      
                      {!address.isDefault && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleAddressAction('Set as default', address.type)}
                          className="w-full hover:bg-purple-50 hover:border-purple-200"
                        >
                          Set as Default
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold text-gray-900">Payment Methods</h2>
                <Button 
                  onClick={() => handlePaymentAction('Add', 'New')}
                  className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white shadow-lg"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Card
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {paymentMethods.map((payment) => (
                  <Card key={payment.id} className="hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm border border-gray-100/50">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-10 bg-gradient-to-r from-purple-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg">
                            <CreditCard className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg">{payment.type}</h3>
                            <p className="text-gray-600">•••• •••• •••• {payment.last4}</p>
                            {payment.isDefault && (
                              <span className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium mt-1 inline-block">
                                Default
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handlePaymentAction('Edit', payment.type)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handlePaymentAction('Delete', payment.type)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="text-gray-600 text-sm mb-4">
                        <p>Expires {payment.expiryMonth}/{payment.expiryYear}</p>
                      </div>
                      
                      {!payment.isDefault && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handlePaymentAction('Set as default', payment.type)}
                          className="w-full hover:bg-purple-50 hover:border-purple-200"
                        >
                          Set as Default
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CustomerDashboard;
