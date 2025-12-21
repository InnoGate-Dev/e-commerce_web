import axios, { AxiosError } from "axios";

const backendServer: string =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:18080";

interface RegistrationDetails {
  name: string;
  email: string;
  password: string;
  role: string;
  businessName?: string;
  phone: string;
  address: string;
  profileImage?: File;
}

interface RegisterResult {
  success: boolean;
  error?: string;
}

export const RegisterUser = async (
  name: string,
  email: string,
  password: string,
  role: string,
  phone: string,
  businessName: string,
  address: string,
  profileImage?: File,
): Promise<RegisterResult> => {
  try {
    let data: FormData | object;
    let headers: any = {};

    if (profileImage) {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("role", role);
      formData.append("phone", phone);
      formData.append("address", address);
      if (businessName) formData.append("businessName", businessName);
      formData.append("profileImage", profileImage);
      headers["Content-Type"] = "multipart/form-data";
      data = formData;
    } else {
      data = {
        name,
        email,
        password,
        role,
        phone,
        address,
        ...(businessName && { businessName }),
      };
    }
    console.log(data);
    const response = await axios.post(
      `${backendServer}/api/auth/register`,
      data,
      {
        headers,
      },
    );
    console.log(response);
    return { success: true };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<any>;
      const responseData = axiosError.response?.data;
      
      // Backend returns { success: false, error: { message, code, details } }
      const errorMessage = 
        responseData?.error?.message ||  // New nested structure
        responseData?.message ||         // Legacy structure
        responseData?.error ||           // Fallback
        axiosError.message ||
        "Registration failed";
      
      return {
        success: false,
        error: typeof errorMessage === 'string' ? errorMessage : "Registration failed",
      };
    }
    return { success: false, error: "Registration failed" };
  }
};
