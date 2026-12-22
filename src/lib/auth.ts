import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connectDB } from "./db";
import { User } from "./models";
import { readSession } from "./session";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  department: string;
  year: number;
  role: "student" | "admin";
  isDemo: boolean;
};

// Data Access Layer: the only place that turns the cookie into a user.
// cache() makes it run once per request even if many components call it.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await readSession();
  if (!session) return null;
  await connectDB();
  const user = await User.findById(session.userId).lean();
  if (!user || user.banned) return null;
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    department: user.department,
    year: user.year,
    role: user.role === "admin" ? "admin" : "student",
    isDemo: Boolean(user.isDemo),
  };
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}

export { canManage, canModerate } from "./permissions";
