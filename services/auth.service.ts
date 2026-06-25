import { api } from "@/lib/axios";

export const authService = {
  async register(
    fullName: string,
    email: string,
    password: string
  ) {
    try {
      const response = await api.post("/auth/register", {
        full_name: fullName,
        email,
        password,
      });

      return {
        data: response.data,
        error: null,
      };
    } catch (error: any) {
      return {
        data: null,
        error:
          error.response?.data?.detail ||
          "Registration failed",
      };
    }
  },

  async login(email: string, password: string) {
    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const token = response.data.access_token;

      localStorage.setItem("token", token);

      return {
        data: response.data,
        error: null,
      };
    } catch (error: any) {
      return {
        data: null,
        error:
          error.response?.data?.detail ||
          "Login failed",
      };
    }
  },

  async getProfile() {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get("/auth/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return response.data;
    } catch (error) {
      return null;
    }
  },

  async logout() {
    localStorage.removeItem("token");
  },

  getSession() {
    return localStorage.getItem("token");
  },
};