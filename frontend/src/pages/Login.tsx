import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { LoginError } from "@/lib/auth/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { signInWithRedirect, getRedirectResult } from "firebase/auth";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);

  // New state variables for form input and UI feedback
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // Get the return URL from location state, default to dashboard
  const from = (location.state as any)?.from || "/user/dashboard";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      await login(email, password);

      // Navigate to the intended destination or dashboard
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof LoginError) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
      setIsLoading(false);
    }
  };

  // Handle Google Sign-In
  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Use redirect instead of popup to avoid COOP errors
      await signInWithRedirect(auth, googleProvider);
      // Note: After redirect, the user will return to this page
      // and we need to handle the result in a useEffect
      return; // Function returns here, actual processing happens after redirect
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/configuration-not-found") {
        setError(
          "Firebase configuration error. Please check your Firebase Console settings (auth domain, provider enabled).",
        );
      } else if (err.code === "auth/popup-closed-by-user") {
        setError("Sign-in cancelled.");
      } else {
        setError(err.message || "Google sign-in failed. Please try again.");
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
          throw new Error(data.error?.message || "Google sign-in failed");
        }

        // Store session using auth context
        // The response should have same format as regular login
        const { user: backendUser, token } = data.data;
        await login(backendUser.email, ""); // Empty password since it's OAuth

        // Manually update auth context with user and token from Google sign-in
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
        // Navigate to dashboard
        navigate(from, { replace: true });
        window.location.reload(); // Reload to update auth state
      } catch (err: any) {
        console.error("Google redirect processing error:", err);
        setError(err.message || "Google sign-in failed. Please try again.");
        setIsLoading(false);
      }
    };

    processGoogleRedirect();
  }, []); // Empty dependency array - only run once on mount

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* ... (rest of your component code) */}
        <form className="space-y-6" onSubmit={handleLogin}>
          {error && (
            <div className="text-red-500 text-sm text-center font-medium">
              {error}
            </div>
          )}
          <div>
            <Label htmlFor="email">Email Address</Label>
            <div className="relative mt-2">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                className="pl-10 focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative mt-2">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="pl-10 pr-10 focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

          <div className="flex items-center justify-between">
            <label className="flex items-center">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-600">Remember me</span>
            </label>
            <Link
              to="/forgot-password"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition-all duration-300 hover:transform hover:scale-105"
            disabled={isLoading}
          >
            {isLoading ? "Signing In..." : "Sign In"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Sign up here
            </Link>
          </p>
        </div>

        {/* Social Login */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">
                Or continue with
              </span>
            </div>
          </div>
          <div className="mt-6 flex justify-center">
            <Button
              type="button"
              variant="outline"
              className="w-full flex items-center justify-center gap-2 border-gray-300"
              onClick={handleGoogleLogin}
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
              Sign in with Google
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
