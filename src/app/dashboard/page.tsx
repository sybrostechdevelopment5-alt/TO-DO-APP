import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";
import TaskList from "./task-list";
import NewTaskForm from "./new-task-form";

// Reads the logged-in user's session (cookies), so render dynamically
// per request — never pre-rendered at build time.
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: tasks } = await supabase
    .from("tasks")
    .select("*, profiles(email)")
    .eq("user_id", user?.id ?? "")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">My Tasks</h1>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard/all"
              className="text-sm font-medium text-gray-900 hover:underline"
            >
              View All Tasks
            </Link>
            <form action={signOut}>
              <button className="text-sm font-medium text-gray-500 hover:text-gray-900">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <NewTaskForm />
        <TaskList tasks={tasks ?? []} currentUserId={user?.id ?? ""} />
      </main>
    </div>
  );
}