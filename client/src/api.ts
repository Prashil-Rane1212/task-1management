import type { ApiError, Task, TaskActivity, TaskInput, TaskPatch, User } from "../../shared/types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as ApiError | null;
    throw new Error(body?.error?.message ?? `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export interface TaskFilters {
  status: string;
  priority: string;
  assignee: string;
  search: string;
}

let activeFilters: TaskFilters = { status: "", priority: "", assignee: "", search: "" };

export function setActiveTaskFilters(filters: Partial<TaskFilters>) {
  activeFilters = { ...activeFilters, ...filters };
}

export async function fetchTasks(signal?: AbortSignal): Promise<Task[]> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(activeFilters)) {
    if (value) params.set(key, value);
  }
  const query = params.size ? `?${params.toString()}` : "";
  return request<Task[]>(`/tasks${query}`, { signal });
}

export const api = {
  users: () => request<User[]>("/users"),
  task: (taskId: string) => request<Task>(`/tasks/${taskId}`),
  stats: () => request<{ total: number; open: number; inProgress: number; completed: number; overdue: number }>("/tasks/stats"),
  activities: (taskId: string) => request<TaskActivity[]>(`/tasks/${taskId}/activities`),
  createTask: (input: TaskInput) => request<Task>("/tasks", { method: "POST", body: JSON.stringify(input) }),
  updateTask: (id: string, patch: TaskPatch) => request<Task>(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
  deleteTask: (id: string) => request<void>(`/tasks/${id}`, { method: "DELETE" }),
};
