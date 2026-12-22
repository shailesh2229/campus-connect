import Link from "next/link";
import { GuestLoginButtons } from "@/components/guest-login";
import { Icon, type IconName } from "@/components/icons";
import { guestLoginEnabled } from "@/lib/demo";

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "search",
    title: "Lost & Found",
    text: "Lost your ID card or earphones? Post it with a photo. Found something? Help it get home.",
  },
  {
    icon: "book",
    title: "Shared Notes",
    text: "Upload and download PDF notes by subject and semester. Like the best ones.",
  },
  {
    icon: "calendar",
    title: "Campus Events",
    text: "See what is happening this week, RSVP in one tap, and propose your own club events.",
  },
  {
    icon: "chat",
    title: "Live Chat",
    text: "Message the person who found your item, or anyone on campus, without sharing your phone number.",
  },
];

export default function Landing() {
  return (
    <div className="flex flex-1 flex-col bg-white">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
            CC
          </span>
          <span className="text-lg font-bold">Campus Connect</span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Sign up
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-indigo-50 via-white to-white" />
        <div className="mx-auto max-w-4xl px-4 pb-16 pt-14 text-center sm:pt-24">
          <span className="inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
            Made for students, by a student
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
            Your whole campus, <span className="text-indigo-600">in one place.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            Find lost items, share notes, discover events and chat with classmates — all with your college account.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/signup"
              className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500"
            >
              Get started — it&apos;s free
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              I have an account
            </Link>
          </div>
          {guestLoginEnabled() && (
            <div className="mx-auto mt-6 max-w-sm">
              <p className="mb-2 text-sm text-slate-500">Just looking? Try the demo — no sign-up needed.</p>
              <GuestLoginButtons />
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-5 px-4 pb-20 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-2xl border border-slate-200 p-6">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <Icon name={f.icon} className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-semibold text-slate-900">{f.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{f.text}</p>
          </div>
        ))}
      </section>

      <footer className="mt-auto border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        Campus Connect · Built with Next.js and MongoDB
      </footer>
    </div>
  );
}
