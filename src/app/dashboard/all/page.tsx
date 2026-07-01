import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import TaskList from "../task-list";
import EmployeeFilter from "./employee-filter";

// Reads the logged-in user's session (cookies), so render dynamically
// per request — never pre-rendered at build time.
export const dynamic = "force-dynamic";

export default async function AllTasksPage({
  searchParams,
}: {
  searchParams: Promise<{ employee?: string }>;
}) {
  const { employee } = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: employees } = await supabase
    .from("profiles")
    .select("id, email")
    .order("email", { ascending: true });

  let query = supabase
    .from("tasks")
    .select("*, profiles(email)")
    .order("created_at", { ascending: false });

  if (employee) {
    query = query.eq("user_id", employee);
  }

  const { data: tasks } = await query;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">All Tasks</h1>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-gray-500 hover:text-gray-900"
          >
            Back to My Tasks
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <EmployeeFilter employees={employees ?? []} />
        <TaskList tasks={tasks ?? []} currentUserId={user?.id ?? ""} />
      </main>
    </div>
  );
}