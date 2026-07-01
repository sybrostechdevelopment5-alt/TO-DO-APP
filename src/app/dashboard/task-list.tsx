"use client";

import { useMemo, useState, useTransition } from "react";
import type { Task } from "@/lib/types";
import {
  PRIORITY_META,
  STATUS_META,
  dueInfo,
  nextStatus,
} from "@/lib/task-config";
import { deleteTask, toggleTaskStatus, updateTask } from "./actions";
import { Avatar, Button, EmptyState, ProgressBar } from "@/components/ui";
import {
  AlertIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  EditIcon,
  GridIcon,
  InboxIcon,
  ListIcon,
  PlusIcon,
  SearchIcon,
  SpinnerIcon,
  TrashIcon,
  XIcon,
} from "@/components/icons";

type StatusFilter = "all" | Task["status"];
type ViewMode = "grid" | "list";
type SortKey = "created" | "due" | "priority" | "title";

/* ════════════════════════════════════════════════════════════════
 *  Toolbar: search + filter chips + sort + view toggle
 * ════════════════════════════════════════════════════════════════ */
function Toolbar({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  sortKey,
  setSortKey,
  view,
  setView,
  counts,
}: {
  search: string;
  setSearch: (v: string) => void;
  statusFilter: StatusFilter;
  setStatusFilter: (v: StatusFilter) => void;
  sortKey: SortKey;
  setSortKey: (v: SortKey) => void;
  view: ViewMode;
  setView: (v: ViewMode) => void;
  counts: Record<StatusFilter, number>;
}) {
  const chips: { key: StatusFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "in_progress", label: "In Progress" },
    { key: "done", label: "Completed" },
  ];

  return (
    <div className="mb-5 space-y-3">
      {/* Search + sort + view toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks by title or description..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-9 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Clear search"
            >
              <XIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="h-10 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-9 text-sm font-medium text-slate-600 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            >
              <option value="created">Newest first</option>
              <option value="due">Due date</option>
              <option value="priority">Priority</option>
              <option value="title">Title (A–Z)</option>
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>

          {/* View toggle */}
          <div className="flex h-10 items-center gap-0.5 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <button
              onClick={() => setView("grid")}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                view === "grid"
                  ? "bg-slate-900 text-white"
                  : "text-slate-400 hover:text-slate-600"
              }`}
              aria-label="Grid view"
              aria-pressed={view === "grid"}
            >
              <GridIcon className="h-4 w-4" />
            </button>
            <button
              onClick={() => setView("list")}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                view === "list"
                  ? "bg-slate-900 text-white"
                  : "text-slate-400 hover:text-slate-600"
              }`}
              aria-label="Table view"
              aria-pressed={view === "list"}
            >
              <ListIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap items-center gap-2">
        {chips.map((chip) => {
          const active = statusFilter === chip.key;
          const count = counts[chip.key] ?? 0;
          return (
            <button
              key={chip.key}
              onClick={() => setStatusFilter(chip.key)}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {chip.label}
              <span
                className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold ${
                  active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
 *  Badges
 * ════════════════════════════════════════════════════════════════ */
function StatusBadge({ status }: { status: Task["status"] }) {
  const m = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${m.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: Task["priority"] }) {
  const m = PRIORITY_META[priority];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${m.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${m.bar}`} />
      {m.label}
    </span>
  );
}

/* ════════════════════════════════════════════════════════════════
 *  Task card (grid view) — the showpiece
 * ════════════════════════════════════════════════════════════════ */
function TaskCard({
  task,
  isOwner,
}: {
  task: Task;
  isOwner: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const due = dueInfo(task.due_date, task.status);
  const progress = STATUS_META[task.status].progress;
  const email = task.profiles?.email;

  function handleStatusCycle() {
    startTransition(() => toggleTaskStatus(task.id, nextStatus(task.status)));
  }
  function handleDelete() {
    if (!confirm(`Delete "${task.title}"?`)) return;
    startTransition(() => deleteTask(task.id));
  }
  function handleUpdate(formData: FormData) {
    startTransition(async () => {
      await updateTask(task.id, formData);
      setEditing(false);
    });
  }

  if (editing) {
    return <EditCard task={task} onCancel={() => setEditing(false)} onSave={handleUpdate} pending={isPending} />;
  }

  return (
    <div className="card-lift group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      {/* Priority accent bar on the left */}
      <span
        className={`absolute inset-y-0 left-0 w-1 ${PRIORITY_META[task.priority].bar}`}
        aria-hidden
      />

      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>
        {isOwner && (
          <div className="flex items-center gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <button
              onClick={() => setEditing(true)}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Edit task"
            >
              <EditIcon className="h-4 w-4" />
            </button>
            <button
              onClick={handleDelete}
              disabled={isPending}
              className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
              aria-label="Delete task"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <h3
        className={`mt-3 text-[15px] font-semibold leading-snug text-slate-900 ${
          task.status === "done" ? "text-slate-400 line-through" : ""
        }`}
      >
        {task.title}
      </h3>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-sm text-slate-500">
          {task.description}
        </p>
      )}

      {/* Progress */}
      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Progress
          </span>
          <span className="text-[11px] font-semibold text-slate-500">
            {progress}%
          </span>
        </div>
        <ProgressBar value={progress} />
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex min-w-0 items-center gap-2">
          {email ? (
            <Avatar seed={email} label={email} size="sm" />
          ) : (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <InboxIcon className="h-3.5 w-3.5" />
            </span>
          )}
          <span className="truncate text-xs text-slate-500">
            {isOwner ? "You" : email}
          </span>
        </div>

        {due.label ? (
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium ${
              due.overdue ? "text-rose-600" : "text-slate-500"
            }`}
            title={task.due_date ?? undefined}
          >
            {due.overdue ? (
              <AlertIcon className="h-3.5 w-3.5" />
            ) : (
              <CalendarIcon className="h-3.5 w-3.5" />
            )}
            {due.label}
          </span>
        ) : (
          <span className="text-xs text-slate-300">No due date</span>
        )}
      </div>

      {/* Owner quick-action: cycle status */}
      {isOwner && (
        <button
          onClick={handleStatusCycle}
          disabled={isPending}
          className="mt-3 inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
        >
          {isPending ? (
            <SpinnerIcon className="h-3.5 w-3.5" />
          ) : task.status === "done" ? (
            <>
              <CheckCircleIcon className="h-3.5 w-3.5" /> Completed — reopen
            </>
          ) : (
            <>
              <PlusIcon className="h-3.5 w-3.5" /> Advance to{" "}
              {STATUS_META[nextStatus(task.status)].label}
            </>
          )}
        </button>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
 *  Edit card (inline form)
 * ════════════════════════════════════════════════════════════════ */
function EditCard({
  task,
  onCancel,
  onSave,
  pending,
}: {
  task: Task;
  onCancel: () => void;
  onSave: (fd: FormData) => void;
  pending: boolean;
}) {
  return (
    <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm ring-2 ring-indigo-500/20 animate-fade-in-fast">
      <form action={onSave} className="space-y-3">
        <input
          name="title"
          defaultValue={task.title}
          required
          autoFocus
          className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-medium focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
        />
        <textarea
          name="description"
          defaultValue={task.description ?? ""}
          rows={2}
          placeholder="Description (optional)"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
        />
        <div className="flex flex-wrap gap-2">
          <select
            name="status"
            defaultValue={task.status}
            className="h-9 rounded-lg border border-slate-300 px-3 text-sm focus:border-indigo-400 focus:outline-none"
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Completed</option>
          </select>
          <select
            name="priority"
            defaultValue={task.priority}
            className="h-9 rounded-lg border border-slate-300 px-3 text-sm focus:border-indigo-400 focus:outline-none"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <input
            type="date"
            name="due_date"
            defaultValue={task.due_date ?? ""}
            className="h-9 rounded-lg border border-slate-300 px-3 text-sm focus:border-indigo-400 focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={pending} size="sm">
            {pending ? (
              <>
                <SpinnerIcon className="h-3.5 w-3.5" /> Saving...
              </>
            ) : (
              "Save changes"
            )}
          </Button>
          <Button type="button" onClick={onCancel} variant="secondary" size="sm">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
 *  Table row item (list / table view)
 * ════════════════════════════════════════════════════════════════ */
function TaskRow({
  task,
  isOwner,
}: {
  task: Task;
  isOwner: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const due = dueInfo(task.due_date, task.status);
  const progress = STATUS_META[task.status].progress;
  const email = task.profiles?.email;

  function handleStatusCycle() {
    startTransition(() => toggleTaskStatus(task.id, nextStatus(task.status)));
  }
  function handleDelete() {
    if (!confirm(`Delete "${task.title}"?`)) return;
    startTransition(() => deleteTask(task.id));
  }
  function handleUpdate(formData: FormData) {
    startTransition(async () => {
      await updateTask(task.id, formData);
      setEditing(false);
    });
  }

  if (editing) {
    return (
      <tr>
        <td colSpan={6} className="bg-indigo-50/40 px-4 py-4">
          <EditCard
            task={task}
            onCancel={() => setEditing(false)}
            onSave={handleUpdate}
            pending={isPending}
          />
        </td>
      </tr>
    );
  }

  return (
    <tr className="group border-t border-slate-100 transition-colors hover:bg-slate-50/70">
      {/* Title + priority bar */}
      <td className="py-3 pl-4 pr-3">
        <div className="flex items-center gap-3">
          <span
            className={`h-8 w-1 shrink-0 rounded-full ${PRIORITY_META[task.priority].bar}`}
            aria-hidden
          />
          <div className="min-w-0">
            <p
              className={`truncate text-sm font-medium ${
                task.status === "done" ? "text-slate-400 line-through" : "text-slate-900"
              }`}
            >
              {task.title}
            </p>
            {task.description && (
              <p className="truncate text-xs text-slate-400">{task.description}</p>
            )}
          </div>
        </div>
      </td>

      {/* Status */}
      <td className="hidden px-3 py-3 sm:table-cell">
        <StatusBadge status={task.status} />
      </td>

      {/* Priority */}
      <td className="hidden px-3 py-3 md:table-cell">
        <PriorityBadge priority={task.priority} />
      </td>

      {/* Progress */}
      <td className="hidden w-32 px-3 py-3 lg:table-cell">
        <div className="flex items-center gap-2">
          <ProgressBar value={progress} className="w-20" />
          <span className="text-xs tabular-nums text-slate-400">{progress}%</span>
        </div>
      </td>

      {/* Due */}
      <td className="hidden px-3 py-3 lg:table-cell">
        {due.label ? (
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium ${
              due.overdue ? "text-rose-600" : "text-slate-500"
            }`}
          >
            {due.overdue ? (
              <AlertIcon className="h-3.5 w-3.5" />
            ) : (
              <CalendarIcon className="h-3.5 w-3.5" />
            )}
            {due.label}
          </span>
        ) : (
          <span className="text-xs text-slate-300">—</span>
        )}
      </td>

      {/* Assignee + actions */}
      <td className="py-3 pl-3 pr-4 text-right">
        <div className="flex items-center justify-end gap-2">
          {email && (
            <div className="hidden items-center gap-2 sm:flex">
              <Avatar seed={email} label={email} size="sm" />
              <span className="max-w-[120px] truncate text-xs text-slate-500">
                {isOwner ? "You" : email}
              </span>
            </div>
          )}
          <div className="flex items-center gap-1 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
            {isOwner && (
              <>
                <button
                  onClick={handleStatusCycle}
                  disabled={isPending}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
                  aria-label="Advance status"
                  title="Advance status"
                >
                  {isPending ? (
                    <SpinnerIcon className="h-4 w-4" />
                  ) : (
                    <CheckCircleIcon className="h-4 w-4" />
                  )}
                </button>
                <button
                  onClick={() => setEditing(true)}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Edit"
                >
                  <EditIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={handleDelete}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Delete"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </td>
    </tr>
  );
}

/* ════════════════════════════════════════════════════════════════
 *  Loading skeletons
 * ════════════════════════════════════════════════════════════════ */
function CardSkeletons({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex gap-2">
            <div className="skeleton h-6 w-20 rounded-full" />
            <div className="skeleton h-6 w-16 rounded-full" />
          </div>
          <div className="skeleton mt-4 h-4 w-3/4 rounded" />
          <div className="skeleton mt-2 h-3 w-full rounded" />
          <div className="skeleton mt-4 h-1.5 w-full rounded-full" />
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2">
              <div className="skeleton h-7 w-7 rounded-full" />
              <div className="skeleton h-3 w-20 rounded" />
            </div>
            <div className="skeleton h-3 w-12 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
 *  Main TaskList component
 * ════════════════════════════════════════════════════════════════ */
export default function TaskList({
  tasks,
  currentUserId,
  loading = false,
}: {
  tasks: Task[];
  currentUserId: string;
  loading?: boolean;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("created");
  const [view, setView] = useState<ViewMode>("grid");

  const counts = useMemo(() => {
    const c: Record<StatusFilter, number> = {
      all: tasks.length,
      pending: 0,
      in_progress: 0,
      done: 0,
    };
    for (const t of tasks) c[t.status]++;
    return c;
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    let out = tasks.filter((t) => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        (t.description?.toLowerCase().includes(q) ?? false)
      );
    });

    out = [...out].sort((a, b) => {
      switch (sortKey) {
        case "due": {
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return a.due_date.localeCompare(b.due_date);
        }
        case "priority":
          return PRIORITY_META[b.priority].weight - PRIORITY_META[a.priority].weight;
        case "title":
          return a.title.localeCompare(b.title);
        case "created":
        default:
          return b.created_at.localeCompare(a.created_at);
      }
    });
    return out;
  }, [tasks, search, statusFilter, sortKey]);

  if (loading) {
    return (
      <div>
        <Toolbar
          search={search}
          setSearch={setSearch}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          sortKey={sortKey}
          setSortKey={setSortKey}
          view={view}
          setView={setView}
          counts={counts}
        />
        <CardSkeletons />
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={<InboxIcon className="h-7 w-7" />}
        title="No tasks yet"
        description="Create your first task to get started. Tasks you add will appear here."
      />
    );
  }

  return (
    <div>
      <Toolbar
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        sortKey={sortKey}
        setSortKey={setSortKey}
        view={view}
        setView={setView}
        counts={counts}
      />

      {visibleTasks.length === 0 ? (
        <EmptyState
          icon={<SearchIcon className="h-7 w-7" />}
          title="No matching tasks"
          description="Try adjusting your search or filters to find what you're looking for."
        />
      ) : view === "grid" ? (
        <div className="stagger grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isOwner={task.user_id === currentUserId}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur">
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="py-2.5 pl-4 pr-3 font-semibold">Task</th>
                  <th className="hidden px-3 py-2.5 sm:table-cell">Status</th>
                  <th className="hidden px-3 py-2.5 md:table-cell">Priority</th>
                  <th className="hidden px-3 py-2.5 lg:table-cell">Progress</th>
                  <th className="hidden px-3 py-2.5 lg:table-cell">Due</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Assignee</th>
                </tr>
              </thead>
              <tbody>
                {visibleTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    isOwner={task.user_id === currentUserId}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
