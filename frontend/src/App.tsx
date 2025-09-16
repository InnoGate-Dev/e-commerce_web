import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/contexts/CartContext";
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
import AdminDashboard from "@/pages/admin/AdminDashboard";
import SellerDashboard from "@/pages/seller/SellerDashboard";
import CustomerDashboard from "@/pages/customer/CustomerDashboard";
import ProductDetail from "@/pages/ProductDetail";
import Cart from "@/pages/Cart";
import Notifications from "@/pages/Notifications";
import NotFound from "@/pages/NotFound";

function App() {
  return (
    <CartProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/contact" element={<ContactUs />} />
              <Route path="/groceries" element={<Groceries />} />
              <Route path="/fashion" element={<Fashion />} />
              <Route path="/properties" element={<Properties />} />
              <Route path="/restaurants" element={<Restaurants />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/seller-dashboard" element={<SellerDashboard />} />
              <Route
                path="/customer-dashboard"
                element={<CustomerDashboard />}
              />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
          <Toaster />
        </div>
      </Router>
    </CartProvider>
  );
}

export default App;
