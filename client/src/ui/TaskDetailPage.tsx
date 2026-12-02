import { useLiveQuery } from "@tanstack/react-db";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, Clock3, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Task, TaskStatus } from "../../../shared/types";
import { api } from "../api";
import { tasksCollection } from "../data";
import { useActivities, useTaskMutations } from "../hooks";

export function TaskDetailPage() {
  const { taskId } = useParams({ from: "/tasks/$taskId" });
  const navigate = useNavigate();
  const { data: tasks = [], isLoading, status: collectionStatus } = useLiveQuery((query) => query.from({ task: tasksCollection }).select(({ task }) => task));
  const taskFromCollection = (tasks as Task[]).find((item) => item.id === taskId);
  const taskQuery = useQuery({ queryKey: ["task", taskId], queryFn: () => api.task(taskId), enabled: !taskFromCollection });
  const task = taskFromCollection ?? taskQuery.data;
  const { data: activities = [], isLoading: activitiesLoading, error: activitiesError } = useActivities(taskId);
  const { update, remove } = useTaskMutations();
  const [error, setError] = useState("");

  if (isLoading || (!task && taskQuery.isLoading)) return <div className="state-card">Loading task…</div>;
  if (!task) return <div className="state-card error-state"><b>{collectionStatus === "error" || taskQuery.isError ? "Couldn’t load task" : "Task not found"}</b><p>{taskQuery.error instanceof Error ? taskQuery.error.message : "This task may have been deleted, or the task list could not be loaded."}</p><Link to="/" className="button button-secondary">Return to board</Link></div>;

  const changeStatus = async (status: TaskStatus) => {
    setError("");
    try { await update.mutateAsync({ id: task.id, patch: { status } }); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Could not update task"); }
  };
  const deleteTask = async () => {
    if (!window.confirm("Delete this task? This action cannot be undone.")) return;
    try { await remove.mutateAsync(task.id); await navigate({ to: "/" }); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Could not delete task"); }
  };

  return <div className="detail-page">
    <Link to="/" className="back-link"><ArrowLeft size={15} /> All tasks</Link>
    <div className="detail-layout">
      <article className="detail-main">
        <div className="detail-actions"><span className={`priority priority-${task.priority}`}><i />{task.priority}</span><Link to="/tasks/$taskId/edit" params={{ taskId }} className="button button-secondary button-small"><Pencil size={14} /> Edit</Link><button className="icon-button danger" onClick={deleteTask} aria-label="Delete task"><Trash2 size={15} /></button></div>
        <h1>{task.title}</h1>
        <div className="detail-description">{task.description || <span className="muted">No description provided.</span>}</div>
        <section className="activity-section"><h2>Activity <span>{activities.length}</span></h2>
          {activitiesLoading ? <p className="muted">Loading activity…</p> : activitiesError ? <p className="form-error">Couldn’t load activity: {activitiesError.message}</p> : activities.length ? <div className="activity-list">{activities.map((activity) => <div className="activity-item" key={activity.id}><span className="activity-mark" /><div><p><b>{activity.actor}</b> {activity.action}</p><time><Clock3 size={12} />{new Date(activity.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time></div></div>)}</div> : <p className="muted">No activity yet.</p>}
        </section>
      </article>
      <aside className="detail-sidebar"><h2>Properties</h2>
        <label className="detail-property"><span>Status</span><select value={task.status} onChange={(event) => void changeStatus(event.target.value as TaskStatus)}><option value="open">Open</option><option value="in_progress">In progress</option><option value="blocked">Blocked</option><option value="completed">Completed</option></select></label>
        <div className="detail-property"><span>Assignee</span><div className="assignee-line">{task.assignee ? <><span className="avatar" style={{ backgroundColor: task.assignee.avatarColor }}>{task.assignee.name.split(" ").map((name) => name[0]).slice(0, 2).join("")}</span>{task.assignee.name}</> : <span className="muted">Unassigned</span>}</div></div>
        <div className="detail-property"><span>Due date</span><div className="property-value">{task.dueDate ? <><CalendarDays size={14} />{new Date(`${task.dueDate}T00:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</> : <span className="muted">No due date</span>}</div></div>
        <div className="detail-property"><span>Created</span><div className="property-value">{new Date(task.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</div></div>
        {error && <div className="form-error">{error}</div>}
      </aside>
    </div>
  </div>;
}
