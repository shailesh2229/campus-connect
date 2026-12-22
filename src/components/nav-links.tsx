"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icons";

export const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/lost-found", label: "Lost & Found", icon: "search" },
  { href: "/notes", label: "Notes", icon: "book" },
  { href: "/events", label: "Events", icon: "calendar" },
  { href: "/messages", label: "Messages", icon: "chat" },
];

const isActive = (pathname: string | null, href: string) =>
  !!pathname && (pathname === href || pathname.startsWith(href + "/"));

function DesktopLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {NAV.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          aria-current={isActive(pathname, n.href) ? "page" : undefined}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-medium transition",
            isActive(pathname, n.href)
              ? "bg-indigo-50 text-indigo-700"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
          )}
        >
          {n.label}
        </Link>
      ))}
    </nav>
  );
}

function MobileLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
      {NAV.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          aria-current={isActive(pathname, n.href) ? "page" : undefined}
          className={cn(
            "flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium",
            isActive(pathname, n.href) ? "text-indigo-600" : "text-slate-500",
          )}
        >
          <Icon name={n.icon} className="h-5 w-5" />
          {n.label === "Lost & Found" ? "Lost" : n.label}
        </Link>
      ))}
    </nav>
  );
}

// The current URL is only known at request time, so the highlighted version
// streams in; until then the same links show without a highlight.
function ActiveDesktop() {
  return <DesktopLinks pathname={usePathname()} />;
}
function ActiveMobile() {
  return <MobileLinks pathname={usePathname()} />;
}

export function DesktopNav() {
  return (
    <Suspense fallback={<DesktopLinks pathname={null} />}>
      <ActiveDesktop />
    </Suspense>
  );
}

export function MobileNav() {
  return (
    <Suspense fallback={<MobileLinks pathname={null} />}>
      <ActiveMobile />
    </Suspense>
  );
}
