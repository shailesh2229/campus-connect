import { guestLogin } from "@/app/actions/auth";
import { SubmitButton } from "@/components/form";
import { cn } from "@/lib/utils";

// Two one-click buttons so recruiters can try the app without signing up.
// Plain forms, so they work even before JavaScript loads.
export function GuestLoginButtons({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      <form action={guestLogin.bind(null, "student")} className="flex-1">
        <SubmitButton
          variant="plain"
          pendingText="Opening demo…"
          className="w-full bg-white text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50"
        >
          Try as student
        </SubmitButton>
      </form>
      <form action={guestLogin.bind(null, "admin")} className="flex-1">
        <SubmitButton
          variant="plain"
          pendingText="Opening demo…"
          className="w-full bg-white text-amber-700 ring-1 ring-amber-200 hover:bg-amber-50"
        >
          Try as admin
        </SubmitButton>
      </form>
    </div>
  );
}
