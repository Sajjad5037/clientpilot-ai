
import apiClient from "./apiClient";

export const login = async (password) => {
  const response = await apiClient.post("/api/auth/login", {
    password,
  });

  return response.data;
};

export const logout = async () => {
  const response = await apiClient.post("/api/auth/logout");

  return response.data;
};

export const getAuthStatus = async () => {
  const response = await apiClient.get("/api/auth/status");

  return response.data;
};
