import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL + "/api";

export interface RecommendationResponse {
  recommendations: string[]; // List of Product IDs
}

export const getRecommendations = async (limit: number = 10, type: string = "product"): Promise<string[]> => {
  const token = localStorage.getItem("token");
  try {
    const response = await axios.get(`${API_URL}/recommendations`, {
      params: { limit, type },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data.recommendations;
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    return [];
  }
};
