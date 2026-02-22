import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Shield,
  Phone,
  MapPin,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegisterUser } from "@/lib/auth/register";
import { useAuth } from "@/contexts/AuthContext";
import { auth, googleProvider } from "@/lib/firebase";
import { signInWithRedirect, getRedirectResult } from "firebase/auth";

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userType, setUserType] = useState<"customer" | "seller">("customer");

  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    phone: "",
    address: "",
    businessName: "",
    businessAddress: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });

  const defaultAvatar = `data:image/svg+xml,${encodeURIComponent(`
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="60" r="60" fill="#E5E7EB"/>
      <circle cx="60" cy="45" r="20" fill="#9CA3AF"/>
      <path d="M60 75c-16.569 0-30 13.431-30 30v15h60V105c0-16.569-13.431-30-30-30z" fill="#9CA3AF"/>
    </svg>
  `)}`;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: type === "checkbox" ? checked : value,
    }));
  };

  const navigate = useNavigate();
  const { login } = useAuth();

  const validateForm = (): boolean => {
    const { fullname, email, phone, password, confirmPassword, agreeToTerms } =
      formData;


    if (
      !fullname.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please fill in all required fields");
      return false;
    }

    if (userType === "customer" && !formData.address.trim()) {
      setError("Please enter your address");
      return false;
    }

    if (userType === "seller") {
      if (!formData.businessName.trim()) {
        setError("Please enter your business name");
        return false;
      }
      if (!formData.businessAddress.trim()) {
        setError("Please enter your business address");
        return false;
      }
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return false;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return false;
    }

    if (!agreeToTerms) {
      setError("Please agree to the Terms of Service and Privacy Policy");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return false;
    }
    return true;
  };

  const HandleSubmitUserRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      console.log(formData);
      const result = await RegisterUser(
        formData.fullname.trim(),
        formData.email.trim(),
        formData.password,
        userType,
        formData.phone.trim(),
        userType === "seller" ? formData.businessName.trim() : "",
        userType === "seller"
          ? formData.businessAddress.trim()
          : formData.address.trim(),
        profileImageFile || undefined
      );
      console.log(result);
      if (result.success) {
        console.log("Registration successful:", result);

        // Automatically log in the user after successful registration
        try {
          await login(formData.email.trim(), formData.password);
          // Navigate to dashboard on successful auto-login
          navigate("/login", { replace: true });
        } catch (loginError) {
          // If auto-login fails, redirect to login page
          console.error("Auto-login failed:", loginError);
          alert(
            "Registration successful! Please log in with your credentials.",
          );
          navigate("/login");
        }
      } else {
        const errorMessage =
          result.error || "Registration failed. Please try again.";
        setError(errorMessage);
      }
    } catch (error) {
      console.error("Registration error:", error);
      let errorMessage = "An unexpected error occurred. Please try again.";
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Google Sign-Up
  const handleGoogleRegistration = async () => {
    console.log("Google authentication initiated");
    setIsLoading(true);
    setError(null);
    console.log("Google registration started...");
    try {
      // Use redirect instead of popup to avoid COOP errors
      // signInWithRedirect triggers a full redirect and does not return a credential here,
      // so do not await its result — the app will reload and getRedirectResult should be
      // handled on mount (see useEffect below).
      signInWithRedirect(auth, googleProvider);
      // After calling signInWithRedirect the browser will redirect away, so nothing more to do here.
      return;
    } catch (err: any) {
      console.error("Error initiating Google redirect sign-in:", err);
      // signInWithRedirect typically fails for configuration issues; popup-specific errors
      // (like popup-closed-by-user) are not applicable here.
      if (err?.code === "auth/configuration-not-found") {
        setError(
          "Firebase configuration error. Please check your Firebase Console settings (auth domain, provider enabled).",
        );
      } else {
        setError(
          err?.message || "Google registration failed. Please try again.",
        );
      }
      setIsLoading(false);
    }
  };

  // Process Google Sign-In redirect result
  React.useEffect(() => {
    const processGoogleRedirect = async () => {
      try {
        console.log("Checking for Google redirect result...");
        const result = await getRedirectResult(auth);
        console.log("Redirect result:", result);

        if (!result) {
          console.log("No redirect result found");
          return; // No redirect result
        }

        const user = result.user;
        console.log("Google user:", user);

        if (!user) {
          throw new Error("No user data received from Google");
        }

        setIsLoading(true);
        console.log("Processing Google authentication...");

        // Call backend with Google user info
        // NOTE: Using the same logic as Login for now, assuming /auth/google handles upsert (registration/login)
        const response = await fetch(
          `${import.meta.env.VITE_API_URL || "http://localhost:18081/api"}/auth/google`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              google_id: user.providerData[0]?.uid || user.uid,
              email: user.email,
              name: user.displayName,
              profile_image: user.photoURL,
            }),
          },
        );

        const data = await response.json();
        console.log("Backend response:", data);

        if (!data.success || !data.data) {
          throw new Error(data.error?.message || "Google registration failed");
        }

        // Store session using auth context
        const { user: backendUser, token } = data.data;
        await login(backendUser.email, ""); // Empty password

        localStorage.setItem("authToken", token);
        localStorage.setItem(
          "userSession",
          JSON.stringify({
            user: backendUser,
            token,
            expiration: new Date(
              Date.now() + 7 * 24 * 60 * 60 * 1000,
            ).toISOString(),
          }),
        );

        console.log("Authentication successful, navigating...");
        // Navigate to dashboard or wherever Login goes
        const from = (location.state as any)?.from || "/user/dashboard";
        navigate(from, { replace: true });
        window.location.reload();
      } catch (err: any) {
        console.error("Google redirect processing error:", err);
        setError(
          err.message || "Google registration failed. Please try again.",
        );
        setIsLoading(false);
      }
    };

    processGoogleRedirect();
  }, []); // Empty dependency array - only run once on mount

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-2xl shadow-xl p-8 animate-fade-scale">
          <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">
            Create Account
          </h1>
          <p className="text-gray-600 text-center mb-8">Join FoodieHub today</p>
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <div className="flex p-1 bg-gray-100 rounded-lg mb-6">
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                userType === "customer"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setUserType("customer")}
            >
              Customer
            </button>
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                userType === "seller"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setUserType("seller")}
            >
              Seller
            </button>
          </div>
          <form onSubmit={HandleSubmitUserRegistration}>
            <div className="space-y-6">
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-100">
                    {profileImageFile ? (
                      <img
                        src={URL.createObjectURL(profileImageFile)}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={defaultAvatar}
                        alt="Default Profile"
                        className="w-full h-full object-cover opacity-50"
                      />
                    )}
                  </div>
                  <label
                    htmlFor="profile-image"
                    className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full cursor-pointer hover:bg-blue-700 transition-colors shadow-md"
                  >
                    <User className="w-4 h-4 text-white" />
                    <input
                      type="file"
                      id="profile-image"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setProfileImageFile(e.target.files[0]);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
              <div>
                <Label htmlFor="fullname">Full Name *</Label>
                <div className="relative mt-2">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    id="fullname"
                    value={formData.fullname}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    className="pl-10 focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="email">Email Address *</Label>
                <div className="relative mt-2">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="john@example.com"
                    className="pl-10 focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <div className="relative mt-2">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+1 (555) 123-4567"
                    className="pl-10 focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                    required
                  />
                </div>
              </div>
              {userType === "customer" && (
                <div>
                  <Label htmlFor="address">Address *</Label>
                  <div className="relative mt-2">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="123 Main St, City, State 12345"
                      className="pl-10 focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                      required
                    />
                  </div>
                </div>
              )}
              {userType === "seller" && (
                <>
                  <div>
                    <Label htmlFor="businessName">Business Name *</Label>
                    <div className="relative mt-2">
                      <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <Input
                        id="businessName"
                        value={formData.businessName}
                        onChange={handleInputChange}
                        placeholder="Your Restaurant/Store Name"
                        className="pl-10 focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="businessAddress">Business Address *</Label>
                    <div className="relative mt-2">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <Input
                        id="businessAddress"
                        value={formData.businessAddress}
                        onChange={handleInputChange}
                        placeholder="Business location"
                        className="pl-10 focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                        required
                      />
                    </div>
                  </div>
                </>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="password">Password *</Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Create password"
                      className="pl-10 pr-10 focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <Label htmlFor="confirmPassword">Confirm Password *</Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="Confirm password"
                      className="pl-10 pr-10 focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                      required
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex items-start">
                <input
                  type="checkbox"
                  id="agreeToTerms"
                  checked={formData.agreeToTerms}
                  onChange={handleInputChange}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-1"
                  required
                />
                <div className="ml-3 text-sm">
                  <p className="text-gray-600">
                    I agree to the{" "}
                    <Link
                      to="/terms"
                      className="text-blue-600 hover:text-blue-700"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      to="/privacy"
                      className="text-blue-600 hover:text-blue-700"
                    >
                      Privacy Policy
                    </Link>
                  </p>
                </div>
              </div>
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition-all duration-300 hover:transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Creating Account...
                  </div>
                ) : (
                  "Create Account"
                )}
              </Button>
            </div>
          </form>
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  Or sign up with
                </span>
              </div>
            </div>
            <div className="mt-6 flex justify-center">
              <Button
                type="button"
                variant="outline"
                className="w-full flex items-center justify-center gap-2 border-gray-300"
                onClick={handleGoogleRegistration}
                disabled={isLoading}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Sign up with Google
              </Button>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
