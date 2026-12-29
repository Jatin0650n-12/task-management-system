import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "/api" : "http://localhost:8080/api"),
  timeout: 12000,
});
export function session() {
  return JSON.parse(sessionStorage.getItem("taskflow") || "null");
}
api.interceptors.request.use((config) => {
  const token = session()?.token;
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});
api.interceptors.response.use(
  (r) => r.data,
  (e) => {
    if (
      e.response?.status === 401 &&
      e.config.headers.Authorization === "Bearer " + session()?.token
    ) {
      sessionStorage.removeItem("taskflow");
      location.reload();
    }
    return Promise.reject(
      new Error(
        e.response?.data?.message ||
          "Cannot reach the server. Check your connection and try again.",
      ),
    );
  },
);
