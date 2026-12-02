import type { NextFunction, Request, Response } from "express";
import { taskFilterSchema, taskInputSchema, taskPatchSchema } from "../../../shared/types.js";
import * as service from "../services/task-service.js";

type TaskRequest = Request<{ id: string }>;

export async function list(req: Request, res: Response, next: NextFunction) {
  const parsed = taskFilterSchema.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid task filters", details: parsed.error.flatten() } });
  try {
    return res.json(await service.listTasks(parsed.data));
  } catch (error) { next(error); }
}

export async function get(req: TaskRequest, res: Response, next: NextFunction) {
  try {
    const task = await service.getTask(req.params.id);
    if (!task) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Task not found" } });
    return res.json(task);
  } catch (error) { return next(error); }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  const parsed = taskInputSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid task", details: parsed.error.flatten() } });
  try { return res.status(201).json(await service.createTask(parsed.data)); } catch (error) { return next(error); }
}

export async function update(req: TaskRequest, res: Response, next: NextFunction) {
  const parsed = taskPatchSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid task", details: parsed.error.flatten() } });
  try {
    const task = await service.updateTask(req.params.id, parsed.data);
    if (!task) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Task not found" } });
    return res.json(task);
  } catch (error) { return next(error); }
}

export async function remove(req: TaskRequest, res: Response, next: NextFunction) {
  try {
    if (!(await service.deleteTask(req.params.id))) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Task not found" } });
    return res.status(204).end();
  } catch (error) { return next(error); }
}

export async function activities(req: TaskRequest, res: Response, next: NextFunction) {
  try {
    if (!(await service.getTask(req.params.id))) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Task not found" } });
    return res.json(await service.listActivities(req.params.id));
  } catch (error) { return next(error); }
}

export async function users(_req: Request, res: Response, next: NextFunction) {
  try { return res.json(await service.listUsers()); } catch (error) { return next(error); }
}

export async function stats(_req: Request, res: Response, next: NextFunction) {
  try { return res.json(await service.getDashboardStats()); } catch (error) { return next(error); }
}
