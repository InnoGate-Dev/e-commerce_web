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
  Upload,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegisterUser } from "@/lib/auth/register";

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [userType, setUserType] = useState<"customer" | "seller">("customer");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("Please select a valid image file");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("Please select an image smaller than 5MB");
        return;
      }
      setProfileImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const removeImage = () => {
    setProfileImage(null);
    setProfileImageFile(null);
  };

  const navigate = useNavigate();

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
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return false;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return false;
    }
    if (userType === "customer" && !formData.address.trim()) {
      setError("Please provide a delivery address");
      return false;
    }
    if (
      userType === "seller" &&
      (!formData.businessName.trim() || !formData.businessAddress.trim())
    ) {
      setError("Please provide business name and address");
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
        userType === "customer"
          ? formData.address.trim()
          : formData.businessAddress.trim(),
        profileImageFile || undefined,
      );
      console.log(result);
      if (result.success) {
        console.log("Registration successful:", result);
        navigate("/login");
        alert(
          "Registration successful! Please check your email for verification.",
        );
      } else {
        const errorMessage =
          result.error &&
          typeof result.error === "object" &&
          result.error.message
            ? result.error.message
            : result.error || "Registration failed. Please try again.";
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8 animate-slide-up">
          <Link to="/" className="inline-block">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-bold text-2xl shadow-lg">
              FoodieHub
            </div>
          </Link>
        </div>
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
          <form onSubmit={HandleSubmitUserRegistration}>
            <div className="mb-6">
              <Label className="text-sm font-medium text-gray-700 mb-3 block">
                Profile Picture
              </Label>
              <div className="flex items-center space-x-6">
                <div className="relative">
                  <img
                    src={profileImage || defaultAvatar}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover border-4 border-gray-200 shadow-md"
                  />
                  {profileImage && (
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                    >
                      ×
                    </button>
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="file"
                    id="profileImage"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="profileImage"
                    className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4 mr-2 text-gray-600" />
                    <span className="text-sm text-gray-700">Upload Photo</span>
                  </label>
                  <p className="text-xs text-gray-500 mt-2">
                    PNG, JPG up to 5MB. Optional.
                  </p>
                </div>
              </div>
            </div>
            <div className="mb-6">
              <Label className="text-sm font-medium text-gray-700 mb-3 block">
                Register as
              </Label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setUserType("customer")}
                  className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                    userType === "customer"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <User className="w-6 h-6 mx-auto mb-2" />
                  <div className="font-medium">Customer</div>
                  <div className="text-xs text-gray-500">
                    Order food & groceries
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setUserType("seller")}
                  className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                    userType === "seller"
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <Shield className="w-6 h-6 mx-auto mb-2" />
                  <div className="font-medium">Seller</div>
                  <div className="text-xs text-gray-500">
                    Sell your products
                  </div>
                </button>
              </div>
            </div>
            <div className="space-y-6">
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
                  <Label htmlFor="address">Delivery Address *</Label>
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
