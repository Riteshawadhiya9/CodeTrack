import { ApiResponse, Problem, Topic, User } from "../types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://codetrack-vj9q.onrender.com/api";

function getAuthHeaders(extraHeaders: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...extraHeaders,
  };
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("codetrack_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  return headers;
}

export async function getProblems(): Promise<Problem[]> {
  try {
    const headers: Record<string, string> = {};
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("codetrack_token");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }
    const res = await fetch(`${API_BASE_URL}/problems`, {
      cache: "no-store",
      headers,
    });
    if (!res.ok) throw new Error("Failed to fetch problems");
    const json: ApiResponse<Problem[]> = await res.json();
    return json.data || [];
  } catch (error) {
    console.error("Error fetching problems:", error);
    return [];
  }
}

export async function getTopics(): Promise<Topic[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/topics`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Failed to fetch topics");
    const json: ApiResponse<Topic[]> = await res.json();
    return json.data || [];
  } catch (error) {
    console.error("Error fetching topics:", error);
    return [];
  }
}

export async function getUsers(): Promise<User[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/users`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Failed to fetch users");
    const json: ApiResponse<User[]> = await res.json();
    return json.data || [];
  } catch (error) {
    console.error("Error fetching users:", error);
    return [];
  }
}

export async function createProblem(problemData: Partial<Problem>): Promise<Problem> {
  const res = await fetch(`${API_BASE_URL}/problems`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(problemData),
  });
  const json: ApiResponse<Problem> = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || "Failed to create problem");
  }
  return json.data;
}

export async function updateProblem(
  id: string,
  problemData: Partial<Problem>
): Promise<Problem> {
  const res = await fetch(`${API_BASE_URL}/problems/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(problemData),
  });
  const json: ApiResponse<Problem> = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || "Failed to update problem");
  }
  return json.data;
}

export async function deleteProblem(id: string): Promise<boolean> {
  const headers: Record<string, string> = {};
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("codetrack_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  const res = await fetch(`${API_BASE_URL}/problems/${id}`, {
    method: "DELETE",
    headers,
  });
  const json: ApiResponse<null> = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || "Failed to delete problem");
  }
  return true;
}

export async function createTopic(topicData: {
  name: string;
  description?: string;
}): Promise<Topic> {
  const res = await fetch(`${API_BASE_URL}/topics`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(topicData),
  });
  const json: ApiResponse<Topic> = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || "Failed to create topic");
  }
  return json.data;
}

// ==========================================
// AUTHENTICATION APIs
// ==========================================

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user: User;
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || "Login failed");
  }
  return data;
}

export async function registerWithEmail(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || "Registration failed");
  }
  return data;
}

export async function loginWithGoogle(
  credentialOrIdToken: string,
  userInfo?: { name?: string; email?: string; picture?: string }
): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      credential: credentialOrIdToken,
      idToken: credentialOrIdToken,
      userInfo,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || "Google authentication failed");
  }
  return data;
}

export async function getCurrentUser(token: string): Promise<User | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    if (!res.ok || !data.success) return null;
    return data.user;
  } catch {
    return null;
  }
}
