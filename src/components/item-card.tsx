/* eslint-disable @next/next/no-img-element -- photos come from our own authenticated /api/files route */
import Link from "next/link";
import type { ItemCardData } from "@/lib/queries";
import { formatDate, timeAgo } from "@/lib/utils";
import { Badge } from "./ui";
import { Icon } from "./icons";

export function KindBadge({ kind }: { kind: "lost" | "found" }) {
  return kind === "lost" ? <Badge tone="rose">Lost</Badge> : <Badge tone="emerald">Found</Badge>;
}

export function ItemPhoto({ item, className }: { item: ItemCardData; className: string }) {
  if (item.photoId) {
    return <img src={`/api/files/${item.photoId}`} alt={item.title} className={`${className} object-cover`} loading="lazy" />;
  }
  return (
    <div
      className={`${className} grid place-items-center ${
        item.kind === "lost" ? "bg-gradient-to-br from-rose-50 to-orange-50 text-rose-300" : "bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-300"
      }`}
    >
      <Icon name="search" className="h-12 w-12" />
    </div>
  );
}

export function matchLabel(score: number) {
  return score >= 0.45 ? "Strong match" : "Possible match";
}

export function ItemCard({ item, score }: { item: ItemCardData; score?: number }) {
  return (
    <Link
      href={`/lost-found/${item.id}`}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative">
        <ItemPhoto item={item} className="h-40 w-full" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <KindBadge kind={item.kind} />
          {item.status === "resolved" && <Badge tone="slate">Resolved</Badge>}
        </div>
        {score !== undefined && (
          <div className="absolute right-3 top-3">
            <Badge tone={score >= 0.45 ? "emerald" : "amber"}>{matchLabel(score)}</Badge>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="line-clamp-1 font-semibold text-slate-900 group-hover:text-indigo-600">{item.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
          <Icon name="pin" className="h-4 w-4 shrink-0" />
          <span className="line-clamp-1">{item.location}</span>
        </p>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            {item.category} · {formatDate(item.date)}
          </span>
          <span>{timeAgo(item.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}
