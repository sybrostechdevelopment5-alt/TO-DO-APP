"use client";

import { useRef, useState, useTransition } from "react";
import { createTask } from "./actions";
import { ChevronDownIcon, PlusIcon, SpinnerIcon } from "@/components/icons";

export default function NewTaskForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await createTask(formData);
        formRef.current?.reset();
        setOpen(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mb-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white py-4 text-sm font-medium text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-600"
      >
        <PlusIcon className="h-4 w-4" />
        Create a new task
      </button>
    );
  }

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm animate-fade-in-fast"
    >
      <h3 className="mb-3 text-sm font-semibold text-slate-900">New task</h3>
      <div className="space-y-3">
        <input
          name="title"
          required
          autoFocus
          placeholder="Task title"
          className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-medium focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
        />
        <textarea
          name="description"
          placeholder="Description (optional)"
          rows={2}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
        />
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <select
              name="priority"
              defaultValue="medium"
              className="h-10 appearance-none rounded-lg border border-slate-300 bg-white pl-3 pr-9 text-sm font-medium focus:border-indigo-400 focus:outline-none"
            >
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
          <input
            type="date"
            name="due_date"
            className="h-10 rounded-lg border border-slate-300 px-3 text-sm text-slate-600 focus:border-indigo-400 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
          {error}
        </p>
      )}

      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-50"
        >
          {isPending ? (
            <>
              <SpinnerIcon className="h-4 w-4" /> Adding...
            </>
          ) : (
            <>
              <PlusIcon className="h-4 w-4" /> Add task
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
          className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
