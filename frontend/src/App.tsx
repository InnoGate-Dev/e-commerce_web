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
import Explore from "@/pages/Explore";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Full_product_details from "@/pages/Full_product_details";
import Cart from "@/pages/Cart";
import NotFound from "@/pages/NotFound";
import CustomerDashboard from "@/pages/customerdash/CustomerDashboard";
import ProductShowcase from "./pages/ProductShowcase";
import ProductRequirements from "@/pages/ProductRequirements";
import Business from "@/pages/Business";
import GlobalSearch from "@/pages/GlobalSearch";
import ProtectedRoute from "@/components/ProtectedRoute";

// Layout component for pages with Header and Footer
function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// Layout for Auth pages (Header only, no Footer)
function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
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

              {/* Auth Routes (Header only, No Footer) */}
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
              </Route>
              
              {/* All other routes with Header and Footer */}
              <Route element={<Layout />}>
                <Route path="/" element={<Index />} />
                <Route path="/about" element={<AboutUs />} />
                <Route path="/contact" element={<ContactUs />} />
                <Route path="/explore" element={<Explore />} />
                <Route path="/requirements" element={<ProductRequirements />} />
                <Route path="/business" element={<Business />} />
                <Route path="/product/:id" element={<Full_product_details />} />
                <Route path="/global-search" element={<GlobalSearch />} />
                <Route path="/productshowcase" element={<ProductShowcase />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
            <Toaster />
          </Router>
        </AuthProvider>
      </CartProvider>
    </SellerModeProvider>
  );
}

export default App;
