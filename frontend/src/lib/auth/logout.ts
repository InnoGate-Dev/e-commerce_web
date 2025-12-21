import axios from "axios";

const backendServer: string =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:18080";

/**
 * Logs out a user by calling the backend logout endpoint
 * @param userId - The user's unique identifier
 * @param token - The user's JWT token
 * @returns Promise that resolves when logout is successful
 */
export const logoutUser = async (
  userId: string,
  token: string,
): Promise<void> => {
  try {
    const url = `${backendServer}/api/auth/logout/${userId}`;

    await axios.post(
      url,
      {},
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        timeout: 5000,
      },
    );
  } catch (error) {
    // Log error but don't throw - we'll still logout locally even if backend fails
    console.error("Backend logout failed:", error);
    // Don't throw the error - graceful degradation
  }
};
