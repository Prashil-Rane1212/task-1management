import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { useEffect, useState } from "react";
import type { Task, TaskInput, TaskPriority, TaskStatus } from "../../../shared/types";
import { api } from "../api";
import { useTaskMutations, useUsers } from "../hooks";
import { useLiveQuery } from "@tanstack/react-db";
import { tasksCollection } from "../data";

const initial: TaskInput = { title: "", description: "", priority: "medium", assigneeId: null, dueDate: null, status: "open" };

export function TaskFormPage() {
  const { taskId } = useParams({ strict: false }) as { taskId?: string };
  const edit = Boolean(taskId && window.location.pathname.endsWith("/edit"));
  const navigate = useNavigate();
  const { data: users = [] } = useUsers();
  const { create, update } = useTaskMutations();
  const [form, setForm] = useState<TaskInput>(initial);
  const [loading, setLoading] = useState(edit);
  const [error, setError] = useState("");
  const { data: matchingTasks = [] } = useLiveQuery((query) => query.from({ task: tasksCollection }).select(({ task }) => task));
  const loaded = (matchingTasks as Task[]).find((task) => task.id === taskId);

  useEffect(() => {
    if (!edit || !taskId) return;
    if (loaded) {
      setForm({ title: loaded.title, description: loaded.description, priority: loaded.priority, assigneeId: loaded.assigneeId, dueDate: loaded.dueDate, status: loaded.status });
      setLoading(false);
      return;
    }
    let active = true;
    void api.task(taskId).then((task) => {
      if (active) setForm({ title: task.title, description: task.description, priority: task.priority, assigneeId: task.assigneeId, dueDate: task.dueDate, status: task.status });
    }).catch((caught: unknown) => {
      if (active) setError(caught instanceof Error ? caught.message : "Could not load task");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [edit, taskId, loaded]);

  const setField = <K extends keyof TaskInput>(key: K, value: TaskInput[K]) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      if (edit && taskId) await update.mutateAsync({ id: taskId, patch: form });
      else await create.mutateAsync(form);
      await navigate({ to: "/" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save this task");
    }
  };

  if (edit && loading && !loaded) return <div className="state-card">Loading task…</div>;
  if (edit && !loading && !loaded && error) return <div className="state-card error-state"><b>Couldn’t load task</b><p>{error}</p><Link to="/" className="button button-secondary">Return to board</Link></div>;
  return <div className="form-page">
    <Link to="/" className="back-link"><ArrowLeft size={15} /> Back to board</Link>
    <div className="form-heading"><span className="eyebrow">{edit ? "TASK DETAILS" : "NEW WORK ITEM"}</span><h1>{edit ? "Edit task" : "Create a task"}</h1><p>Give your team the context they need to get it done.</p></div>
    <form className="task-form" onSubmit={submit}>
      <label className="field"><span>Task title <b>*</b></span><input required maxLength={160} autoFocus placeholder="e.g. Refresh the onboarding flow" value={form.title} onChange={(event) => setField("title", event.target.value)} /></label>
      <label className="field"><span>Description</span><textarea rows={5} maxLength={5000} placeholder="Add a few details about this task…" value={form.description} onChange={(event) => setField("description", event.target.value)} /></label>
      <div className="form-row">
        <label className="field"><span>Priority</span><select value={form.priority} onChange={(event) => setField("priority", event.target.value as TaskPriority)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></select></label>
        <label className="field"><span>Status</span><select value={form.status} onChange={(event) => setField("status", event.target.value as TaskStatus)}><option value="open">Open</option><option value="in_progress">In progress</option><option value="blocked">Blocked</option><option value="completed">Completed</option></select></label>
      </div>
      <div className="form-row">
        <label className="field"><span>Assignee</span><select value={form.assigneeId ?? ""} onChange={(event) => setField("assigneeId", event.target.value || null)}><option value="">Unassigned</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label>
        <label className="field"><span>Due date</span><span className="date-input-wrap"><CalendarDays size={16} /><input type="date" value={form.dueDate ?? ""} onChange={(event) => setField("dueDate", event.target.value || null)} /></span></label>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="form-actions"><Link to="/" className="button button-secondary">Cancel</Link><button className="button button-primary" disabled={create.isPending || update.isPending}>{create.isPending || update.isPending ? "Saving…" : edit ? "Save changes" : "Create task"}</button></div>
    </form>
  </div>;
}
