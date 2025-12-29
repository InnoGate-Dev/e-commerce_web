import { BrowserRouter as Router, Routes, Route, Outlet } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/contexts/CartContext";
import { SellerModeProvider } from "@/contexts/SellerModeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Index from "@/pages/Index";
import AboutUs from "@/pages/AboutUs";
import ContactUs from "@/pages/ContactUs";
import Groceries from "@/pages/Groceries";
import Fashion from "@/pages/Fashion";
import Properties from "@/pages/Properties";
import Restaurants from "@/pages/Restaurants";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ProductDetail from "@/pages/ProductDetail";
import Cart from "@/pages/Cart";
import NotFound from "@/pages/NotFound";
import CustomerDashboard from "@/pages/customerdash/CustomerDashboard";
import ProductShowcase from "./pages/ProductShowcase";
import ProtectedRoute from "@/components/ProtectedRoute";
import ShopList from "./components/ShopList";

// Layout component for pages with Header and Footer
function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
    </div>
  );
}

function App() {
  return (
    <SellerModeProvider>
      <CartProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Protected Dashboard Route */}
              <Route 
                path="/user/dashboard" 
                element={
                  <ProtectedRoute>
                    <CustomerDashboard />
                  </ProtectedRoute>
                } 
              />
              
              {/* All other routes with Header and Footer */}
              <Route element={<Layout />}>
                <Route path="/" element={<Index />} />
                <Route path="/about" element={<AboutUs />} />
                <Route path="/contact" element={<ContactUs />} />
                <Route path="/groceries" element={<Groceries />} />
                <Route path="/fashion" element={<Fashion />} />
                <Route path="/properties" element={<Properties />} />
                <Route path="/restaurants" element={<Restaurants />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/productshowcase" element={<ProductShowcase />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Router>
        </AuthProvider>
      </CartProvider>
    </SellerModeProvider>
  );
}

export default App;
