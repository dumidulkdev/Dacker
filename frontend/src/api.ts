const API_BASE = "/api";

export type LoginResponse = {
  access_token: string;
  token_type: string;
  force_change: boolean;
};

export type Overview = {
  containers: number;
  images: number;
  running: number;
  stopped: number;
  timestamp: string;
};

export type ContainerStats = {
  cpu_percent: number;
  mem_percent: number;
  mem_usage: number;
  mem_limit: number;
} | null;

export type ContainerInfo = {
  id: string;
  name: string;
  image: string;
  status: string;
  state: Record<string, unknown>;
  created: string;
  ports: Record<string, unknown>;
  stats: ContainerStats;
};

export type ImageInfo = {
  id: string;
  short_id: string;
  tags: string[];
  size: number;
  created: string;
  labels: Record<string, string>;
};

function getToken(): string | null {
  return localStorage.getItem("dacker_token");
}

function setToken(token: string) {
  localStorage.setItem("dacker_token", token);
}

function clearToken() {
  localStorage.removeItem("dacker_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined)
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (res.status === 401) {
    clearToken();
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: "Request failed" }));
    const message = body?.detail || "Request failed";
    throw new Error(message);
  }

  return res.json();
}

export async function login(username: string, password: string) {
  const data = await request<LoginResponse>("/login", {
    method: "POST",
    body: JSON.stringify({ username, password })
  });
  setToken(data.access_token);
  return data;
}

export async function changePassword(newPassword: string, confirmPassword: string) {
  return request<{ message: string }>("/change-password", {
    method: "POST",
    body: JSON.stringify({ new_password: newPassword, confirm_password: confirmPassword })
  });
}

export async function fetchOverview() {
  return request<Overview>("/overview");
}

export async function fetchContainers() {
  return request<ContainerInfo[]>("/containers");
}

export async function fetchContainerDetails(id: string) {
  return request<Record<string, unknown>>(`/containers/${id}`);
}

export async function fetchContainerLogs(id: string) {
  return request<{ logs: string }>(`/containers/${id}/logs`);
}

export async function containerAction(id: string, action: "start" | "stop" | "restart") {
  return request<{ status: string }>(`/containers/${id}/${action}`, { method: "POST" });
}

export async function updateContainer(id: string) {
  return request<{ status: string }>(`/containers/${id}/update`, { method: "POST" });
}

export async function removeContainer(id: string) {
  return request<{ status: string }>(`/containers/${id}`, { method: "DELETE" });
}

export async function fetchImages() {
  return request<ImageInfo[]>("/images");
}

export async function fetchImageDetails(id: string) {
  return request<Record<string, unknown>>(`/images/${id}`);
}

export async function updateImage(id: string) {
  return request<{ status: string }>(`/images/${id}/update`, { method: "POST" });
}

export async function removeImage(id: string) {
  return request<{ status: string }>(`/images/${id}`, { method: "DELETE" });
}

export { getToken, clearToken };
