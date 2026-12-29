
import apiClient from "./apiClient";

export const getGmailStatus = async () => {
  const response = await apiClient.get("/api/gmail/status");
  return response.data;
};

export const connectGmail = () => {
  window.location.href = `${
    apiClient.defaults.baseURL
  }/api/gmail/connect`;
};

export const disconnectGmail = async () => {
  const response = await apiClient.post("/api/gmail/disconnect");
  return response.data;
};
