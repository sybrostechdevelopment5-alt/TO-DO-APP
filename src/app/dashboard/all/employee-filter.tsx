"use client";

import { useRouter, useSearchParams } from "next/navigation";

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

  return (
    <div className="mb-4 flex items-center gap-2">
      <label htmlFor="employee-filter" className="text-sm font-medium text-gray-600">
        Filter by employee:
      </label>
      <select
        id="employee-filter"
        value={current}
        onChange={handleChange}
        className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
      >
        <option value="">All employees</option>
        {employees.map((emp) => (
          <option key={emp.id} value={emp.id}>
            {emp.email}
          </option>
        ))}
      </select>
    </div>
  );
}