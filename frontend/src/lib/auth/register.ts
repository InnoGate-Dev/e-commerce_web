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
      data = new FormData();
      data.append("name", name);
      data.append("email", email);
      data.append("password", password);
      data.append("role", role);
      data.append("phone", phone);
      data.append("address", address);
      if (businessName) data.append("businessName", businessName);
      data.append("profileImage", profileImage);
      headers["Content-Type"] = "multipart/form-data";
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
      const axiosError = error as AxiosError;
      return {
        success: false,
        error:
          axiosError.response?.data?.message ||
          axiosError.response?.data?.error ||
          "Registration failed",
      };
    }
    return { success: false, error: "Registration failed" };
  }
};
