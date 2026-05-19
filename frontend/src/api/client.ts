const API_BASE = "/api";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 204) return undefined as T;
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const msg = data?.detail || data?.message || `HTTP ${res.status}`;
    throw new ApiError(res.status, msg);
  }
  return data as T;
}

export const api = {
  get: <T>(p: string) => request<T>(p, { method: "GET" }),
  post: <T>(p: string, body?: any) => request<T>(p, { method: "POST", body: JSON.stringify(body) }),
  delete: <T>(p: string) => request<T>(p, { method: "DELETE" }),
};

export async function login(email: string, password: string): Promise<{ access_token: string }> {
  return api.post("/auth/login", { email, password });
}

export async function register(email: string, password: string): Promise<any> {
  return api.post("/auth/register", { email, password });
}

export async function me(): Promise<any> {
  return api.get("/auth/me");
}

export async function createPoll(data: { title: string; description?: string; options: string[]; deadline?: string | null }): Promise<any> {
  return api.post("/polls", data);
}

export async function myPolls(): Promise<any[]> {
  return api.get("/polls/mine");
}

export async function getPoll(shortId: string): Promise<any> {
  return api.get(`/polls/${shortId}`);
}

export async function publicPoll(shortId: string): Promise<any> {
  return api.get(`/public/poll/${shortId}`);
}

export async function castVote(shortId: string, optionId: number): Promise<any> {
  return api.post(`/votes/${shortId}`, { option_id: optionId });
}

export async function myVoteStatus(shortId: string): Promise<{ has_voted: boolean; is_expired: boolean; is_closed: boolean }> {
  return api.get(`/votes/me/${shortId}`);
}

export async function getResults(shortId: string): Promise<any> {
  return api.get(`/polls/${shortId}/results`);
}

export async function closePoll(shortId: string): Promise<any> {
  return api.post(`/polls/${shortId}/close`);
}

export async function deletePoll(shortId: string): Promise<void> {
  return api.delete(`/polls/${shortId}`);
}

export async function exportCSV(shortId: string): Promise<string> {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/polls/${shortId}/export`, {
    headers: { Authorization: `Bearer ${token || ""}` },
  });
  if (!res.ok) throw new Error("Export failed");
  return res.text();
}
