<<<<<<< HEAD
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";
=======
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
>>>>>>> 7ce395f97e89dfd97b5e8080c937b505d85cddd1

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

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Something went wrong");
  }

  return response.json();
}