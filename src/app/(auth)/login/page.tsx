import type { Metadata } from "next";
import Link from "next/link";
import { GuestLoginButtons } from "@/components/guest-login";
import { guestLoginEnabled } from "@/lib/demo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-500">Log in with your college email.</p>
      <div className="mt-6">
        <LoginForm />
      </div>
      {guestLoginEnabled() && (
        <div className="mt-6">
          <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            or explore without an account
            <span className="h-px flex-1 bg-slate-200" />
          </div>
          <GuestLoginButtons className="mt-4" />
        </div>
      )}
      <p className="mt-6 text-center text-sm text-slate-500">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-indigo-600 hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
