import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { countUnreadConversations } from "@/lib/chat";
import { countUnreadNotifications } from "@/lib/queries";
import { logout } from "@/app/actions/auth";
import { initials } from "@/lib/utils";
import { Icon } from "./icons";

export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link href="/login" className="text-sm font-semibold text-indigo-600">
        Log in
      </Link>
    );
  }
  const [unread, alerts] = await Promise.all([
    countUnreadConversations(user.id),
    countUnreadNotifications(user.id),
  ]);

  return (
    <div className="flex items-center gap-2">
      {user.role === "admin" && (
        <Link
          href="/admin"
          className="hidden items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-100 sm:flex"
        >
          <Icon name="shield" className="h-4 w-4" /> Admin
        </Link>
      )}
      <Link
        href="/notifications"
        aria-label={alerts ? `Notifications, ${alerts} new` : "Notifications"}
        className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
      >
        <Icon name="bell" />
        {alerts > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
            {alerts}
          </span>
        )}
      </Link>
      <Link
        href="/messages"
        aria-label={unread ? `Messages, ${unread} unread` : "Messages"}
        className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
      >
        <Icon name="chat" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
            {unread}
          </span>
        )}
      </Link>
      <Link
        href="/profile"
        title={user.name}
        className="grid h-9 w-9 place-items-center rounded-full bg-indigo-600 text-xs font-bold text-white"
      >
        {initials(user.name)}
      </Link>
      <form action={logout}>
        <button type="submit" title="Log out" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
          <Icon name="logout" />
          <span className="sr-only">Log out</span>
        </button>
      </form>
    </div>
  );
}

export function UserMenuSkeleton() {
  return <div className="h-9 w-32 animate-pulse rounded-lg bg-slate-100" />;
}
