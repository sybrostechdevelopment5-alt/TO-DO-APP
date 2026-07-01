"use client";

import { useState, useTransition } from "react";
import { Task } from "@/lib/types";
import { deleteTask, toggleTaskStatus, updateTask } from "./actions";

const statusStyles: Record<Task["status"], string> = {
  pending: "bg-gray-100 text-gray-700",
  in_progress: "bg-blue-100 text-blue-700",
  done: "bg-green-100 text-green-700",
};

const priorityStyles: Record<Task["priority"], string> = {
  low: "text-gray-400",
  medium: "text-amber-500",
  high: "text-red-500",
};

export default function TaskList({
  tasks,
  currentUserId,
}: {
  tasks: Task[];
  currentUserId: string;
}) {
  if (tasks.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-400">
        No tasks yet. Add your first one above.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} isOwner={task.user_id === currentUserId} />
      ))}
    </ul>
  );
}

function TaskItem({ task, isOwner }: { task: Task; isOwner: boolean }) {
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleStatusCycle() {
    const next: Record<Task["status"], Task["status"]> = {
      pending: "in_progress",
      in_progress: "done",
      done: "pending",
    };
    startTransition(() => {
      toggleTaskStatus(task.id, next[task.status]);
    });
  }

  function handleDelete() {
    if (!confirm(`Delete "${task.title}"?`)) return;
    startTransition(() => {
      deleteTask(task.id);
    });
  }

  function handleUpdate(formData: FormData) {
    startTransition(async () => {
      await updateTask(task.id, formData);
      setEditing(false);
    });
  }

  if (editing) {
    return (
      <li className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <form action={handleUpdate} className="space-y-3">
          <input
            name="title"
            defaultValue={task.title}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <textarea
            name="description"
            defaultValue={task.description ?? ""}
            rows={2}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap gap-3">
            <select
              name="status"
              defaultValue={task.status}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In progress</option>
              <option value="done">Done</option>
            </select>
            <select
              name="priority"
              defaultValue={task.priority}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <input
              type="date"
              name="due_date"
              defaultValue={task.due_date ?? ""}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-gray-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-700"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="flex items-start justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h3
            className={`font-medium text-gray-900 ${
              task.status === "done" ? "line-through text-gray-400" : ""
            }`}
          >
            {task.title}
          </h3>
          <span className={`text-xs font-semibold ${priorityStyles[task.priority]}`}>
            ● {task.priority}
          </span>
        </div>
        {task.profiles?.email && (
          <p className="mt-0.5 text-xs text-gray-400">
            Created by {isOwner ? "you" : task.profiles.email}
          </p>
        )}
        {task.description && (
          <p className="mt-1 text-sm text-gray-500">{task.description}</p>
        )}
        <div className="mt-2 flex items-center gap-2">
          {isOwner ? (
            <button
              onClick={handleStatusCycle}
              disabled={isPending}
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[task.status]}`}
            >
              {task.status.replace("_", " ")}
            </button>
          ) : (
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[task.status]}`}>
              {task.status.replace("_", " ")}
            </span>
          )}
          {task.due_date && (
            <span className="text-xs text-gray-400">Due {task.due_date}</span>
          )}
        </div>
      </div>
      <div className="ml-4 flex gap-3">
        {isOwner && (
          <>
            <button
              onClick={() => setEditing(true)}
              className="text-sm text-gray-500 hover:text-gray-900"
            >
              Edit
            </button>
            <button
              onClick={handleDelete}
              disabled={isPending}
              className="text-sm text-red-500 hover:text-red-700"
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}
