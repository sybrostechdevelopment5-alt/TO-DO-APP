import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";
import TaskList from "./task-list";
import NewTaskForm from "./new-task-form";
import { AppHeader, SignOutButton } from "@/components/app-header";
import { StatCard } from "@/components/ui";
import { CheckCircleIcon, ClockIcon, FlagIcon, LayersIcon } from "@/components/icons";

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

  const list = tasks ?? [];
  const stats = {
    total: list.length,
    inProgress: list.filter((t) => t.status === "in_progress").length,
    done: list.filter((t) => t.status === "done").length,
    high: list.filter((t) => t.priority === "high").length,
  };

  return (
    <div className="min-h-screen">
      <AppHeader
        email={user?.email}
        active="my-tasks"
        signOutSlot={
          <form action={signOut}>
            <SignOutButton />
          </form>
        }
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Page title */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track and manage everything on your plate.
          </p>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard
            label="Total"
            value={stats.total}
            icon={<LayersIcon className="h-4 w-4" />}
            accent="text-indigo-600"
          />
          <StatCard
            label="In Progress"
            value={stats.inProgress}
            icon={<ClockIcon className="h-4 w-4" />}
            accent="text-blue-600"
          />
          <StatCard
            label="Completed"
            value={stats.done}
            icon={<CheckCircleIcon className="h-4 w-4" />}
            accent="text-emerald-600"
          />
          <StatCard
            label="High priority"
            value={stats.high}
            icon={<FlagIcon className="h-4 w-4" />}
            accent="text-rose-600"
          />
        </div>

        <NewTaskForm />
        <TaskList tasks={list} currentUserId={user?.id ?? ""} />
      </main>
    </div>
  );
}
