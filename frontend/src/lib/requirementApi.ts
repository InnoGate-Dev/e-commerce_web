import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const getAuthToken = () => localStorage.getItem('token');

export interface Requirement {
  id: string;
  customer_id: string;
  name: string;
  description?: string;
  quantity?: number;
  location?: string;
  created_at: string;
  updated_at: string;
  customer_name?: string;
}

export const requirementApi = {
  getAllRequirements: async (page: number = 1, limit: number = 100) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/requirements`, {
      params: { page, limit },
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },

  getRequirementById: async (requirementId: string) => {
    const token = getAuthToken();
    const response = await axios.get(`${API_BASE_URL}/requirements/${requirementId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },
};

export default requirementApi;
