import { api } from "@/lib/axios";

export const authService = {
  // ==========================================
  // REGISTER
  // ==========================================

  async register(
    fullName: string,
    email: string,
    password: string
  ) {
    try {
      const response = await api.post(
        "/auth/register",
        {
          full_name: fullName,
          email,
          password,
        }
      );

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

  // ==========================================
  // LOGIN
  // ==========================================

  async login(
    email: string,
    password: string
  ) {
    try {
      const response = await api.post(
        "/auth/login",
        {
          email,
          password,
        }
      );

      const token =
        response.data.access_token;

      localStorage.setItem(
        "token",
        token
      );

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

  // ==========================================
  // FORGOT PASSWORD
  // ==========================================

  async forgotPassword(
    email: string
  ) {
    try {
      const response = await api.post(
        "/auth/forgot-password",
        {
          email,
        }
      );

      return {
        data: response.data,
        error: null,
      };
    } catch (error: any) {
      return {
        data: null,
        error:
          error.response?.data?.detail ||
          "Failed to send reset code",
      };
    }
  },

  // ==========================================
  // RESET PASSWORD
  // ==========================================

  async resetPassword(
    email: string,
    code: string,
    newPassword: string
  ) {
    try {
      const response = await api.post(
        "/auth/reset-password",
        {
          email,
          code,
          new_password: newPassword,
        }
      );

      return {
        data: response.data,
        error: null,
      };
    } catch (error: any) {
      return {
        data: null,
        error:
          error.response?.data?.detail ||
          "Password reset failed",
      };
    }
  },

  // ==========================================
  // GET PROFILE
  // ==========================================

  async getProfile() {
    try {
      const token =
        localStorage.getItem(
          "token"
        );

      const response =
        await api.get(
          "/auth/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

      return response.data;
    } catch (error) {
      return null;
    }
  },

  // ==========================================
  // LOGOUT
  // ==========================================

  logout() {
    localStorage.removeItem(
      "token"
    );
  },

  // ==========================================
  // GET SESSION
  // ==========================================

  getSession() {
    return localStorage.getItem(
      "token"
    );
  },
};