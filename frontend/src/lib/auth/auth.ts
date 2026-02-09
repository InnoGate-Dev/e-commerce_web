import axios, { AxiosError } from "axios";

// Get backend URL from environment variables or use a default
const backendServer: string =
  import.meta.env.VITE_API_URL || "http://localhost:18081/api";

interface ErrorResponse {
  message: string;
  code: number;
  details?: string;
}

interface BaseResponse {
  success: boolean;
  error?: ErrorResponse;
}

interface LoginSuccessResponse extends BaseResponse {
  success: true;
  data: {
    user: UserData;
    token: string;
  };
}

interface LoginErrorResponse extends BaseResponse {
  success: false;
  error: ErrorResponse;
}

type LoginResponse = LoginSuccessResponse | LoginErrorResponse;

interface UserData {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
}

interface SessionData {
  user: UserData;
  token: string;
  expiration: string;
}

export class LoginError extends Error {
  public readonly code: number;
  public readonly details?: string;

  constructor(message: string, code: number, details?: string) {
    super(message);
    this.name = "LoginError";
    this.code = code;
    this.details = details;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, LoginError);
    }
  }
}

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidPassword = (password: string): boolean => {
  return password.length >= 8;
};

const UserLogin = async (
  email: string,
  password: string,
): Promise<LoginSuccessResponse> => {
  if (!email || !password) {
    throw new LoginError("Email and password are required", 400);
  }

  if (!isValidEmail(email)) {
    throw new LoginError(
      "Invalid email format",
      400,
      "Email must be a valid format",
    );
  }
  // if (!isValidPassword(password)) {
  //   throw new LoginError(
  //     "Invalid password",
  //     400,
  //     "Password must be at least 8 characters long",
  //   );
  // }

  if (!backendServer) {
    throw new LoginError("Backend server URL is not configured", 500);
  }

  try {
    const url: string = `${backendServer}/auth/login`;
    const response = await axios.post<LoginResponse>(
      url,
      {
        email,
        password,
      },
      {
        timeout: 10000,
        headers: {
          "Content-Type": "application/json",
        },
        validateStatus: (status) => status < 500,
      },
    );

    const responseData = response.data;

    if (!responseData.success) {
      const error = responseData.error;
      throw new LoginError(
        error?.message || "Login failed",
        error?.code || 500,
        error?.details,
      );
    }

    if (responseData.success && responseData.data) {
      return responseData;
    }

    throw new LoginError("Unexpected response format", 500);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;

      if (axiosError.response) {
        const errorData = axiosError.response.data as LoginErrorResponse;
        throw new LoginError(
          errorData.error?.message || "Server error",
          errorData.error?.code || axiosError.response.status,
          errorData.error?.details,
        );
      } else if (axiosError.request) {
        throw new LoginError(
          "Network error - no response received",
          0,
          "Check your internet connection",
        );
      } else {
        throw new LoginError("Request setup error", 0, axiosError.message);
      }
    }

    if (error instanceof LoginError) {
      throw error;
    }
    throw new LoginError(
      "Unknown error occurred during login",
      500,
      error instanceof Error ? error.message : "Unknown error",
    );
  }
};

export const authService = {
  login: UserLogin,

  storeToken: (token: string): void => {
    if (typeof window !== "undefined") {
      localStorage.setItem("authToken", token);
    }
  },

  getToken: (): string | null => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("authToken");
    }
    return null;
  },

  clearToken: (): void => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("authToken");
    }
  },

  // Session storage functions with expiration (using localStorage for 7-day persistence)
  storeUserSession: (userData: UserData, token: string): void => {
    if (typeof window !== "undefined") {
      const expiration = new Date();
      expiration.setDate(expiration.getDate() + 7); // 7 days expiration

      const sessionData: SessionData = {
        user: userData,
        token,
        expiration: expiration.toISOString(),
      };

      localStorage.setItem("userSession", JSON.stringify(sessionData));
      // Also store token in localStorage for auth service to use
      localStorage.setItem("authToken", token);
    }
  },

  getUserSession: (): { user: UserData; token: string } | null => {
    if (typeof window !== "undefined") {
      const sessionData = localStorage.getItem("userSession");

      if (sessionData) {
        const parsedData = JSON.parse(sessionData) as SessionData;

        // Check if session has expired
        const expiration = new Date(parsedData.expiration);
        const now = new Date();

        if (now > expiration) {
          // Session expired, clear it and return null
          localStorage.removeItem("userSession");
          localStorage.removeItem("authToken");
          return null;
        }

        return {
          user: parsedData.user,
          token: parsedData.token,
        };
      }
    }
    return null;
  },

  clearUserSession: (): void => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("userSession");
      localStorage.removeItem("authToken");
    }
  },

  isAuthenticated: (): boolean => {
    if (typeof window !== "undefined") {
      const session = localStorage.getItem("userSession");
      if (!session) return false;

      const parsedData = JSON.parse(session) as SessionData;
      const expiration = new Date(parsedData.expiration);
      const now = new Date();

      return now < expiration;
    }
    return false;
  },

  getUserRole: (): string | null => {
    if (typeof window !== "undefined") {
      const session = localStorage.getItem("userSession");
      if (!session) return null;

      const parsedData = JSON.parse(session) as SessionData;
      return parsedData.user.role;
    }
    return null;
  },

  forgotPassword: async (email: string): Promise<void> => {
    if (!isValidEmail(email)) {
      throw new Error("Invalid email address");
    }

    const url = `${backendServer}/auth/forgot-password`;

    try {
      await axios.post(
        url,
        { email },
        {
          timeout: 10000,
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          error.response?.data?.message ||
            "Failed to send password reset email",
        );
      }
      throw new Error("Network error. Please try again.");
    }
  },

  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    if (!token || !newPassword) {
      throw new Error("Token and new password are required");
    }

    if (newPassword.length < 6) {
      throw new Error("Password must be at least 6 characters long");
    }

    const url = `${backendServer}/auth/reset-password`;

    try {
      await axios.post(
        url,
        {
          token,
          new_password: newPassword,
        },
        {
          timeout: 10000,
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage =
          error.response?.data?.message || "Failed to reset password";
        throw new Error(errorMessage);
      }
      throw new Error("Network error. Please try again.");
    }
  },

  googleSignIn: async (googleToken: string): Promise<LoginSuccessResponse> => {
    if (!googleToken) {
      throw new LoginError("Google token is required", 400);
    }

    const url = `${backendServer}/auth/google`;

    try {
      // Note: You'll need to decode the Google JWT token on the client side
      // or send it to backend for verification
      // For now, we'll assume the token contains user info

      const response = await axios.post<LoginResponse>(
        url,
        { google_token: googleToken },
        {
          timeout: 10000,
          headers: {
            "Content-Type": "application/json",
          },
          validateStatus: (status) => status < 500,
        },
      );

      const responseData = response.data;

      if (!responseData.success) {
        const error = responseData.error;
        throw new LoginError(
          error?.message || "Google sign-in failed",
          error?.code || 500,
          error?.details,
        );
      }

      if (responseData.success && responseData.data) {
        return responseData;
      }

      throw new LoginError("Unexpected response format", 500);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        if (axiosError.response) {
          const errorData = axiosError.response.data as LoginErrorResponse;
          throw new LoginError(
            errorData.error?.message || "Google authentication failed",
            errorData.error?.code || axiosError.response.status,
            errorData.error?.details,
          );
        }
      }

      if (error instanceof LoginError) {
        throw error;
      }

      throw new LoginError(
        "Failed to authenticate with Google",
        500,
        error instanceof Error ? error.message : "Unknown error",
      );
    }
  },
};
