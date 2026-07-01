"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Avatar } from "@/components/ui";
import { ChevronDownIcon, UserIcon } from "@/components/icons";

export default function EmployeeFilter({
  employees,
}: {
  employees: { id: string; email: string }[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams.get("employee") ?? "";

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value;
    if (value) {
      router.push(`/dashboard/all?employee=${value}`);
    } else {
      router.push("/dashboard/all");
    }
  }

  const selected = employees.find((emp) => emp.id === current);

  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <div className="relative inline-flex items-center">
        {selected ? (
          <Avatar seed={selected.email} label={selected.email} size="sm" className="absolute left-1.5 z-10" />
        ) : (
          <span className="absolute left-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <UserIcon className="h-3.5 w-3.5" />
          </span>
        )}
        <select
          aria-label="Filter by employee"
          value={current}
          onChange={handleChange}
          className="h-10 appearance-none rounded-xl border border-slate-200 bg-white py-0 pl-10 pr-9 text-sm font-medium text-slate-600 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
        >
          <option value="">All employees</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.email}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>

      {selected && (
        <span className="text-xs text-slate-400">
          Showing tasks created by{" "}
          <span className="font-medium text-slate-600">{selected.email}</span>
        </span>
      )}
    </div>
  );
}
