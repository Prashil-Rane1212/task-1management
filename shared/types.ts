import { z } from "zod";

export const taskStatusSchema = z.enum(["open", "in_progress", "blocked", "completed"]);
export const taskPrioritySchema = z.enum(["low", "medium", "high", "critical"]);

export const taskInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(5000).default(""),
  priority: taskPrioritySchema,
  assigneeId: z.string().uuid().nullable(),
  dueDate: z.string().date().nullable(),
  status: taskStatusSchema.default("open"),
});

export const taskPatchSchema = taskInputSchema.partial();
export const taskFilterSchema = z.object({
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assignee: z.string().uuid().optional(),
  search: z.string().trim().max(160).optional(),
});

export type TaskStatus = z.infer<typeof taskStatusSchema>;
export type TaskPriority = z.infer<typeof taskPrioritySchema>;
export type TaskInput = z.infer<typeof taskInputSchema>;
export type TaskPatch = z.infer<typeof taskPatchSchema>;

export interface User {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  assignee: User | null;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskActivity {
  id: string;
  taskId: string;
  actor: string;
  action: string;
  createdAt: string;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
