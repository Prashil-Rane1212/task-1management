import { useLiveQuery } from "@tanstack/react-db";
import { Link } from "@tanstack/react-router";
import { CalendarDays, CircleAlert, CircleCheck, CircleDashed, Clock3, ListChecks, Plus, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { setActiveTaskFilters } from "../api";
import type { Task, TaskPriority, TaskStatus } from "../../../shared/types";
import { tasksCollection } from "../data";
import { useStats, useTaskMutations, useUsers } from "../hooks";

const columns: { id: TaskStatus; label: string; color: string }[] = [
  { id: "open", label: "Open", color: "gray" },
  { id: "in_progress", label: "In progress", color: "blue" },
  { id: "blocked", label: "Blocked", color: "orange" },
  { id: "completed", label: "Completed", color: "green" },
];

const priorityLabels: Record<TaskPriority, string> = { low: "Low", medium: "Medium", high: "High", critical: "Critical" };

function Avatar({ name, color }: { name: string; color: string }) {
  const initials = name.split(" ").map((part) => part[0]).slice(0, 2).join("");
  return <span className="avatar" style={{ backgroundColor: color }} title={name}>{initials}</span>;
}

function TaskCard({ task }: { task: Task }) {
  const { update } = useTaskMutations();
  const [statusError, setStatusError] = useState("");
  const updateStatus = async (event: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusError("");
    try { await update.mutateAsync({ id: task.id, patch: { status: event.target.value as TaskStatus } }); }
    catch (error) { setStatusError(error instanceof Error ? error.message : "Could not update task status"); }
  };
  const due = task.dueDate ? new Date(`${task.dueDate}T00:00:00`) : null;
  const overdue = due && due < new Date(new Date().toDateString()) && task.status !== "completed";
  return (
    <article className="task-card">
      <div className="task-card-top"><span className={`priority priority-${task.priority}`}><i />{priorityLabels[task.priority]}</span><Link to="/tasks/$taskId" params={{ taskId: task.id }} className="card-menu" aria-label="View task">···</Link></div>
      <Link to="/tasks/$taskId" params={{ taskId: task.id }} className="task-title">{task.title}</Link>
      {task.description && <p className="task-description">{task.description}</p>}
      <div className="task-card-footer">
        {due ? <span className={`due-date ${overdue ? "is-overdue" : ""}`}><CalendarDays size={13} />{due.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span> : <span />}
        {task.assignee ? <Avatar name={task.assignee.name} color={task.assignee.avatarColor} /> : <span className="avatar avatar-empty">—</span>}
      </div>
      <div className="card-status"><select aria-label={`Change status for ${task.title}`} value={task.status} onChange={updateStatus} style={{ position: "static", width: "auto", height: "auto", opacity: 1, border: 0, background: "transparent", fontSize: 9, padding: 0, appearance: "none" }}>{columns.map((column) => <option key={column.id} value={column.id}>{column.label}</option>)}</select>{statusError && <span title={statusError} style={{ color: "#b66262", fontSize: 11 }}>!</span>}</div>
    </article>
  );
}

export function BoardPage() {
  const { data: tasks = [], isLoading, status: collectionStatus } = useLiveQuery((query) => query.from({ task: tasksCollection }).select(({ task }) => task));
  const { data: stats, isLoading: statsLoading, error: statsError } = useStats();
  const { data: users = [] } = useUsers();
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [assignee, setAssignee] = useState("");
  const queryClient = useQueryClient();
  const taskError = queryClient.getQueryState(["tasks"])?.error;
  const isError = collectionStatus === "error";
  const dateLabel = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).toUpperCase();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    setActiveTaskFilters({ status, priority, assignee });
    void queryClient.invalidateQueries({ queryKey: ["tasks"] });
  }, [status, priority, assignee, queryClient]);

  const counts = (stats && !statsLoading) ? [
    { label: "Total tasks", value: stats.total, icon: <ListChecks size={17} />, tone: "purple" },
    { label: "Open", value: stats.open, icon: <CircleDashed size={17} />, tone: "gray" },
    { label: "In progress", value: stats.inProgress, icon: <Clock3 size={17} />, tone: "blue" },
    { label: "Completed", value: stats.completed, icon: <CircleCheck size={17} />, tone: "green" },
    { label: "Overdue", value: stats.overdue, icon: <CircleAlert size={17} />, tone: "orange" },
  ] : [];

  return (
    <>
      <div className="page-heading">
        <div><div className="eyebrow">{dateLabel}</div><h1>{greeting}, Jordan <span className="wave">✦</span></h1><p>Here’s what’s happening with your team today.</p></div>
        <Link to="/tasks/new" className="button button-primary"><Plus size={16} /> Create task</Link>
      </div>
      <section className="stats-grid" aria-label="Task overview">
        {counts.map((item) => <div className="stat-card" key={item.label}><span className={`stat-icon ${item.tone}`}>{item.icon}</span><div><span className="stat-value">{item.value}</span><span className="stat-label">{item.label}</span></div></div>)}
        {statsLoading && <div className="stats-loading">Loading your overview…</div>}
        {statsError && <div className="stats-loading">Overview unavailable: {statsError.message}</div>}
      </section>
      <div className="board-heading"><div><h2>Tasks <span className="task-total">{tasks.length}</span></h2><p>Keep your team’s work moving forward.</p></div><div className="board-tools"><SlidersHorizontal size={15} /><span>Filter by</span>
        <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option>{columns.map((column) => <option key={column.id} value={column.id}>{column.label}</option>)}</select>
        <select aria-label="Filter by priority" value={priority} onChange={(event) => setPriority(event.target.value)}><option value="">All priorities</option>{Object.entries(priorityLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
        <select aria-label="Filter by assignee" value={assignee} onChange={(event) => setAssignee(event.target.value)}><option value="">Everyone</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select>
      </div></div>
      {isError ? <div className="state-card error-state"><b>Couldn’t load tasks</b><p>{taskError instanceof Error ? taskError.message : "The task service could not be reached."}</p><button className="button button-secondary" onClick={() => void queryClient.invalidateQueries({ queryKey: ["tasks"] })}>Try again</button></div>
        : isLoading ? <div className="state-card">Loading tasks…</div>
          : tasks.length === 0 ? <div className="state-card empty-state"><span className="empty-illustration"><ListChecks size={26} /></span><h3>No tasks found</h3><p>Create a task or try changing your filters.</p><Link to="/tasks/new" className="button button-primary"><Plus size={15} /> Create task</Link></div>
            : <section className="kanban-board">{columns.filter((column) => !status || column.id === status).map((column) => {
              const items = (tasks as Task[]).filter((task) => task.status === column.id);
              return <div className="kanban-column" key={column.id}><header className="column-heading"><span className={`column-dot ${column.color}`} /><h3>{column.label}</h3><span className="column-count">{items.length}</span><button aria-label={`Add ${column.label} task`} className="column-add" onClick={() => window.location.assign("/tasks/new")}><Plus size={15} /></button></header>{items.length ? items.map((task) => <TaskCard task={task} key={task.id} />) : <div className="column-empty">No tasks yet</div>}</div>;
            })}</section>}
    </>
  );
}
