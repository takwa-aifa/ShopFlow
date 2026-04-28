const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem("access_token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Check if response is empty (status 204) or has no content length
  const isNoContent = response.status === 204 || response.headers.get("content-length") === "0";

  if (!response.ok) {
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.indexOf("application/json") !== -1) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Server Error");
    } else {
      const textError = await response.text();
      throw new Error("Backend Error: " + textError);
    }
  }

  // Safely parse JSON or return empty object if no body exists
  return isNoContent ? {} : response.json().catch(() => ({}));
}
