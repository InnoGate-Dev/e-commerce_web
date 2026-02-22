import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { SellerModeProvider } from "@/contexts/SellerModeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Index from "@/pages/Index";
import AboutUs from "@/pages/AboutUs";
import ContactUs from "@/pages/ContactUs";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Full_product_details from "@/pages/Full_product_details";
import Cart from "@/pages/Cart";
import NotFound from "@/pages/NotFound";
import ProtectedRoute from "@/components/ProtectedRoute";

// Lazy load components for code splitting
const AboutUs = lazy(() => import("@/pages/AboutUs"));
const ContactUs = lazy(() => import("@/pages/ContactUs"));
const Login = lazy(() => import("@/pages/Login"));
const Register = lazy(() => import("@/pages/Register"));
const ForgotPassword = lazy(() => import("@/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/ResetPassword"));
const Full_product_details = lazy(() => import("@/pages/Full_product_details"));
const Cart = lazy(() => import("@/pages/Cart"));
const CustomerDashboard = lazy(() => import("@/pages/customerdash/CustomerDashboard"));
const ProductShowcase = lazy(() => import("./pages/ProductShowcase"));
const ProductRequirements = lazy(() => import("@/pages/ProductRequirements"));
const Business = lazy(() => import("@/pages/Business"));
const BusinessProfile = lazy(() => import("@/pages/BusinessProfile"));
const QuotationForm = lazy(() => import("@/components/QuotationForm"));
const GlobalSearch = lazy(() => import("@/pages/GlobalSearch"));



// Loading fallback component
const LoadingFallback = () => (
  <div className="flex justify-center items-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  </div>
);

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
      <AuthProvider>
          <Router>
            <Routes>
              {/* Protected Dashboard Route */}
              <Route 
                path="/user/dashboard" 
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<LoadingFallback />}>
                      <CustomerDashboard />
                    </Suspense>
                  </ProtectedRoute>
                } 
              />

              {/* Auth Routes (Header only, No Footer) */}
              <Route element={<AuthLayout />}>
                <Route path="/login" element={
                  <Suspense fallback={<LoadingFallback />}>
                    <Login />
                  </Suspense>
                } />
                <Route path="/register" element={
                  <Suspense fallback={<LoadingFallback />}>
                    <Register />
                  </Suspense>
                } />
                <Route path="/forgot-password" element={
                  <Suspense fallback={<LoadingFallback />}>
                    <ForgotPassword />
                  </Suspense>
                } />
                <Route path="/reset-password/:token" element={
                  <Suspense fallback={<LoadingFallback />}>
                    <ResetPassword />
                  </Suspense>
                } />
              </Route>
              
              {/* All other routes with Header and Footer */}
              <Route element={<Layout />}>
                <Route path="/" element={<Index />} />
                <Route path="/about" element={<AboutUs />} />
                <Route path="/contact" element={<ContactUs />} />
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
    </SellerModeProvider>
  );
}

export default App;
