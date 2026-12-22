import "server-only";
import { Types } from "mongoose";
import { connectDB } from "./db";
import { CampusEvent, Item, Note, User } from "./models";

/* ---------- Lost & Found ---------- */
export type ItemCardData = {
  id: string;
  kind: "lost" | "found";
  title: string;
  description: string;
  category: string;
  location: string;
  date: Date;
  photoId: string | null;
  status: "open" | "resolved";
  createdAt: Date;
  owner: { id: string; name: string };
};

type ItemFilters = { q?: string; kind?: string; category?: string; status?: string; ownerId?: string };

export async function listItems(f: ItemFilters, limit = 60): Promise<ItemCardData[]> {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (f.kind === "lost" || f.kind === "found") filter.kind = f.kind;
  if (f.category) filter.category = f.category;
  if (f.status === "open" || f.status === "resolved") filter.status = f.status;
  if (f.ownerId) filter.owner = f.ownerId;
  if (f.q?.trim()) {
    const rx = new RegExp(f.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: rx }, { description: rx }, { location: rx }];
  }
  const docs = await Item.find(filter)
    .sort({ status: 1, createdAt: -1 })
    .limit(limit)
    .populate<{ owner: { _id: Types.ObjectId; name: string } }>("owner", "name")
    .lean();
  return docs.map(toItemCard);
}

export async function getItem(id: string) {
  if (!Types.ObjectId.isValid(id)) return null;
  await connectDB();
  const doc = await Item.findById(id)
    .populate<{ owner: { _id: Types.ObjectId; name: string } }>("owner", "name department")
    .lean();
  return doc ? toItemCard(doc) : null;
}

function toItemCard(d: {
  _id: Types.ObjectId;
  kind: string;
  title: string;
  description: string;
  category: string;
  location: string;
  date: Date;
  photo?: Types.ObjectId | null;
  status: string;
  createdAt?: Date;
  owner: { _id: Types.ObjectId; name: string } | null;
}): ItemCardData {
  return {
    id: String(d._id),
    kind: d.kind === "found" ? "found" : "lost",
    title: d.title,
    description: d.description,
    category: d.category,
    location: d.location,
    date: d.date,
    photoId: d.photo ? String(d.photo) : null,
    status: d.status === "resolved" ? "resolved" : "open",
    createdAt: d.createdAt ?? new Date(),
    owner: { id: d.owner ? String(d.owner._id) : "", name: d.owner?.name ?? "Deleted user" },
  };
}

/* ---------- Notes ---------- */
export type NoteCardData = {
  id: string;
  title: string;
  subject: string;
  semester: number;
  description: string;
  fileId: string;
  fileSize: number;
  downloads: number;
  likes: number;
  likedByMe: boolean;
  createdAt: Date;
  owner: { id: string; name: string };
};

export async function listNotes(
  f: { q?: string; semester?: string; sort?: string; ownerId?: string },
  viewerId: string,
  limit = 60,
): Promise<NoteCardData[]> {
  await connectDB();
  const filter: Record<string, unknown> = {};
  const sem = Number(f.semester);
  if (sem >= 1 && sem <= 8) filter.semester = sem;
  if (f.ownerId) filter.owner = f.ownerId;
  if (f.q?.trim()) {
    const rx = new RegExp(f.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: rx }, { subject: rx }];
  }
  const sort: Record<string, 1 | -1> =
    f.sort === "popular" ? { downloads: -1, createdAt: -1 } : { createdAt: -1 };
  const docs = await Note.find(filter)
    .sort(sort)
    .limit(limit)
    .populate<{ owner: { _id: Types.ObjectId; name: string } }>("owner", "name")
    .populate<{ file: { _id: Types.ObjectId; size: number } }>("file", "size")
    .lean();
  return docs.map((d) => ({
    id: String(d._id),
    title: d.title,
    subject: d.subject,
    semester: d.semester,
    description: d.description ?? "",
    fileId: d.file ? String(d.file._id) : "",
    fileSize: d.file?.size ?? 0,
    downloads: d.downloads ?? 0,
    likes: d.likes?.length ?? 0,
    likedByMe: (d.likes ?? []).some((l) => String(l) === viewerId),
    createdAt: (d as { createdAt?: Date }).createdAt ?? new Date(),
    owner: { id: d.owner ? String(d.owner._id) : "", name: d.owner?.name ?? "Deleted user" },
  }));
}

/* ---------- Events ---------- */
export type EventCardData = {
  id: string;
  title: string;
  description: string;
  venue: string;
  club: string;
  startsAt: Date;
  status: "pending" | "approved" | "rejected";
  attendees: number;
  goingByMe: boolean;
  owner: { id: string; name: string; isDemo: boolean };
};

export async function listEvents(
  f: { scope?: "upcoming" | "past" | "pending" | "mine"; ownerId?: string },
  viewerId: string,
  limit = 60,
): Promise<EventCardData[]> {
  await connectDB();
  const now = new Date();
  const filter: Record<string, unknown> = {};
  let sort: Record<string, 1 | -1> = { startsAt: 1 };
  if (f.scope === "pending") filter.status = "pending";
  else if (f.scope === "mine") filter.owner = f.ownerId;
  else if (f.scope === "past") {
    filter.status = "approved";
    filter.startsAt = { $lt: now };
    sort = { startsAt: -1 };
  } else {
    filter.status = "approved";
    filter.startsAt = { $gte: now };
  }
  const docs = await CampusEvent.find(filter)
    .sort(sort)
    .limit(limit)
    .populate<{ owner: { _id: Types.ObjectId; name: string; isDemo?: boolean } }>("owner", "name isDemo")
    .lean();
  return docs.map((d) => ({
    id: String(d._id),
    title: d.title,
    description: d.description,
    venue: d.venue,
    club: d.club ?? "",
    startsAt: d.startsAt,
    status: d.status as EventCardData["status"],
    attendees: d.attendees?.length ?? 0,
    goingByMe: (d.attendees ?? []).some((a) => String(a) === viewerId),
    owner: {
      id: d.owner ? String(d.owner._id) : "",
      name: d.owner?.name ?? "Deleted user",
      isDemo: Boolean(d.owner?.isDemo),
    },
  }));
}

/* ---------- Admin stats ---------- */
export async function getAdminStats() {
  await connectDB();
  const since = new Date();
  since.setDate(since.getDate() - 13);
  since.setHours(0, 0, 0, 0);

  const [users, items, openItems, resolvedItems, notes, events, pendingEvents, byCategory, signups, downloads] =
    await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ status: "open" }),
      Item.countDocuments({ status: "resolved" }),
      Note.countDocuments(),
      CampusEvent.countDocuments({ status: "approved" }),
      CampusEvent.countDocuments({ status: "pending" }),
      Item.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      User.aggregate<{ _id: string; count: number }>([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
      ]),
      Note.aggregate<{ _id: null; total: number }>([{ $group: { _id: null, total: { $sum: "$downloads" } } }]),
    ]);

  // fill all 14 days so the chart has no gaps
  const signupMap = new Map(signups.map((s) => [s._id, s.count]));
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(since);
    d.setDate(d.getDate() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return { label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), value: signupMap.get(key) ?? 0 };
  });

  return {
    users,
    items,
    openItems,
    resolvedItems,
    notes,
    events,
    pendingEvents,
    downloads: downloads[0]?.total ?? 0,
    byCategory: byCategory.map((c) => ({ label: c._id, value: c.count })),
    signups: days,
  };
}

// hideEmails: the demo admin sees the user list, but not real people's emails.
export async function listUsers(q?: string, { hideEmails = false } = {}) {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (q?.trim()) {
    const rx = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = hideEmails ? [{ name: rx }] : [{ name: rx }, { email: rx }];
  }
  const users = await User.find(filter, { passwordHash: 0 }).sort({ createdAt: -1 }).limit(100).lean();
  return users.map((u) => ({
    id: String(u._id),
    name: u.name,
    email: hideEmails && !u.isDemo ? maskEmail(u.email) : u.email,
    department: u.department,
    year: u.year,
    role: u.role,
    banned: u.banned,
    createdAt: (u as { createdAt?: Date }).createdAt ?? new Date(),
  }));
}

// "riya.shah@college.edu" -> "r•••@college.edu"
export function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 1)}•••@${domain ?? ""}`;
}
