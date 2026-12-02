import { and, asc, desc, eq, ilike, or } from "drizzle-orm";
import type { TaskInput, TaskPatch } from "../../../shared/types.js";
import { db } from "../db/client.js";
import { taskActivities, tasks, users } from "../db/schema.js";

const taskSelection = {
  id: tasks.id,
  title: tasks.title,
  description: tasks.description,
  status: tasks.status,
  priority: tasks.priority,
  assigneeId: tasks.assigneeId,
  dueDate: tasks.dueDate,
  createdAt: tasks.createdAt,
  updatedAt: tasks.updatedAt,
  assignee: {
    id: users.id,
    name: users.name,
    email: users.email,
    avatarColor: users.avatarColor,
  },
};

export interface TaskFilters {
  status?: string;
  priority?: string;
  assignee?: string;
  search?: string;
}

export async function listTasks(filters: TaskFilters) {
  const conditions = [];
  if (filters.status) conditions.push(eq(tasks.status, filters.status as typeof tasks.$inferSelect.status));
  if (filters.priority) conditions.push(eq(tasks.priority, filters.priority as typeof tasks.$inferSelect.priority));
  if (filters.assignee) conditions.push(eq(tasks.assigneeId, filters.assignee));
  if (filters.search) {
    const term = `%${filters.search}%`;
    conditions.push(or(ilike(tasks.title, term), ilike(tasks.description, term))!);
  }

  const rows = await db
    .select(taskSelection)
    .from(tasks)
    .leftJoin(users, eq(tasks.assigneeId, users.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(tasks.dueDate), desc(tasks.updatedAt));
  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getTask(id: string) {
  const rows = await db.select(taskSelection).from(tasks).leftJoin(users, eq(tasks.assigneeId, users.id)).where(eq(tasks.id, id)).limit(1);
  const row = rows[0];
  return row ? { ...row, createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString() } : null;
}

export async function createTask(input: TaskInput) {
  const task = await db.transaction(async (tx) => {
    const [created] = await tx.insert(tasks).values(input).returning();
    await tx.insert(taskActivities).values({ taskId: created.id, action: "Task created" });
    if (input.assigneeId) {
      const [assignee] = await tx.select({ name: users.name }).from(users).where(eq(users.id, input.assigneeId)).limit(1);
      if (assignee) await tx.insert(taskActivities).values({ taskId: created.id, action: `Assigned to ${assignee.name}` });
    }
    return created;
  });
  return getTask(task.id);
}

export async function updateTask(id: string, patch: TaskPatch) {
  const existing = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
  if (!existing[0]) return null;

  const changes = Object.entries(patch).filter(([key, value]) => value !== existing[0][key as keyof typeof existing[0]]);
  if (!changes.length) return getTask(id);

  await db.transaction(async (tx) => {
    await tx.update(tasks).set({ ...patch, updatedAt: new Date() }).where(eq(tasks.id, id));
    for (const [key, value] of changes) {
      if (key === "status") {
        await tx.insert(taskActivities).values({
          taskId: id,
          action: `Status changed: ${formatValue(existing[0].status)} → ${formatValue(value)}`,
        });
      } else if (key === "assigneeId") {
        const [assignee] = value
          ? await tx.select({ name: users.name }).from(users).where(eq(users.id, value as string)).limit(1)
          : [];
        await tx.insert(taskActivities).values({
          taskId: id,
          action: assignee ? `Assigned to ${assignee.name}` : "Assignee removed",
        });
      }
    }
  });
  return getTask(id);
}

function formatValue(value: unknown) {
  return String(value).replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export async function deleteTask(id: string) {
  const [deleted] = await db.delete(tasks).where(eq(tasks.id, id)).returning({ id: tasks.id });
  return Boolean(deleted);
}

export async function listUsers() {
  return db.select({ id: users.id, name: users.name, email: users.email, avatarColor: users.avatarColor }).from(users).orderBy(asc(users.name));
}

export async function listActivities(taskId: string) {
  return db.select().from(taskActivities).where(eq(taskActivities.taskId, taskId)).orderBy(desc(taskActivities.createdAt));
}

export async function getDashboardStats() {
  const allTasks = await db.select({ status: tasks.status, dueDate: tasks.dueDate }).from(tasks);
  const today = new Date().toISOString().slice(0, 10);
  return {
    total: allTasks.length,
    open: allTasks.filter((task) => task.status === "open").length,
    inProgress: allTasks.filter((task) => task.status === "in_progress").length,
    completed: allTasks.filter((task) => task.status === "completed").length,
    overdue: allTasks.filter((task) => task.dueDate && task.dueDate < today && task.status !== "completed").length,
  };
}
