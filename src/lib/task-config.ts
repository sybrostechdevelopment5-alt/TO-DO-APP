import type { Task } from "./types";

/*
 * ─── Single source of truth for task presentation ───────────────
 * Status + priority labels, colors, icons, and the progress value
 * DERIVED from status (no backend changes — the DB only stores
 * pending | in_progress | done).
 */

export type StatusKey = Task["status"];        // pending | in_progress | done
export type PriorityKey = Task["priority"];    // low | medium | high

export const STATUS_META: Record<
  StatusKey,
  {
    label: string;
    badge: string;      // tailwind classes for badge
    dot: string;        // tailwind classes for dot
    progress: number;   // 0..100 derived from status
  }
> = {
  pending: {
    label: "Pending",
    badge: "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200",
    dot: "bg-slate-400",
    progress: 0,
  },
  in_progress: {
    label: "In Progress",
    badge: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200",
    dot: "bg-blue-500",
    progress: 50,
  },
  done: {
    label: "Completed",
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
    dot: "bg-emerald-500",
    progress: 100,
  },
};

export const PRIORITY_META: Record<
  PriorityKey,
  {
    label: string;
    badge: string;
    bar: string;        // color of the priority indicator bar/dot
    weight: number;     // for sorting (higher = more urgent)
  }
> = {
  low: {
    label: "Low",
    badge: "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200",
    bar: "bg-slate-300",
    weight: 1,
  },
  medium: {
    label: "Medium",
    badge: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
    bar: "bg-amber-400",
    weight: 2,
  },
  high: {
    label: "High",
    badge: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200",
    bar: "bg-rose-500",
    weight: 3,
  },
};

export const STATUS_ORDER: StatusKey[] = ["pending", "in_progress", "done"];

/** Next status when cycling pending → in_progress → done → pending. */
export function nextStatus(current: StatusKey): StatusKey {
  const idx = STATUS_ORDER.indexOf(current);
  return STATUS_ORDER[(idx + 1) % STATUS_ORDER.length];
}

/** Human "Due ..." label + overdue flag, derived from due_date. */
export function dueInfo(
  dueDate: string | null,
  status: StatusKey
): { label: string | null; overdue: boolean } {
  if (!dueDate) return { label: null, overdue: false };
  const due = new Date(dueDate + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round(
    (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  const overdue = diffDays < 0 && status !== "done";

  let label: string;
  if (diffDays === 0) label = "Due today";
  else if (diffDays === 1) label = "Due tomorrow";
  else if (diffDays === -1) label = "Was due yesterday";
  else if (diffDays < 0) label = `Overdue ${Math.abs(diffDays)}d`;
  else if (diffDays <= 7) label = `Due in ${diffDays}d`;
  else label = due.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

  return { label, overdue };
}

/** Initials for an email-based avatar (e.g. "alice@x.com" -> "AL"). */
export function initialsFromEmail(email: string): string {
  const name = email.split("@")[0];
  const parts = name.split(/[._-]/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/** Deterministic gradient for an avatar based on its seed (email/id). */
export function avatarGradient(seed: string): string {
  const palettes = [
    "from-indigo-500 to-violet-500",
    "from-sky-500 to-blue-600",
    "from-emerald-500 to-teal-600",
    "from-amber-500 to-orange-600",
    "from-rose-500 to-pink-600",
    "from-fuchsia-500 to-purple-600",
    "from-cyan-500 to-sky-600",
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return palettes[Math.abs(hash) % palettes.length];
}
