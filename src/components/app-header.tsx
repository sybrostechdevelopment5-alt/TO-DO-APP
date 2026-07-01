import Link from "next/link";
import { Avatar } from "@/components/ui";
import { LogoutIcon } from "@/components/icons";

/*
 * ─── App header ─────────────────────────────────────────────────
 * Shared sticky top bar with brand mark, nav, user identity, and
 * sign-out. The sign-out form must live where the server action is
 * imported, so we accept it as a node prop.
 */
export function AppHeader({
  email,
  active,
  signOutSlot,
}: {
  email: string | null | undefined;
  active: "my-tasks" | "all-tasks";
  signOutSlot: React.ReactNode;
}) {
  const navItem = (href: string, label: string, isActive: boolean) => (
    <Link
      href={href}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
        isActive
          ? "bg-slate-100 text-slate-900"
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand + nav */}
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </span>
            <span className="hidden text-[15px] font-semibold tracking-tight text-slate-900 sm:inline">
              Taskflow
            </span>
          </Link>

          <nav className="flex items-center gap-1">
            {navItem("/dashboard", "My Tasks", active === "my-tasks")}
            {navItem("/dashboard/all", "All Tasks", active === "all-tasks")}
          </nav>
        </div>

        {/* User */}
        <div className="flex items-center gap-3">
          {email && (
            <div className="flex items-center gap-2">
              <Avatar seed={email} label={email} size="sm" />
              <span className="hidden max-w-[160px] truncate text-sm font-medium text-slate-600 sm:inline">
                {email}
              </span>
            </div>
          )}
          {signOutSlot}
        </div>
      </div>
    </header>
  );
}

/* Convenience: a sign-out button styled to match the header. Wrap the
   server action's <form> around this in the page. */
export function SignOutButton() {
  return (
    <button
      type="submit"
      className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
      title="Sign out"
    >
      <LogoutIcon className="h-4 w-4" />
      <span className="hidden sm:inline">Sign out</span>
    </button>
  );
}
