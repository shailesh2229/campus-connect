"use server";

import { revalidatePath } from "next/cache";
import { canModerate, requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { isObjectId } from "@/lib/utils";

export async function toggleBan(userId: string) {
  const admin = await requireAdmin();
  if (!canModerate(admin)) return; // demo admin can look, not change
  if (!isObjectId(userId) || userId === admin.id) return; // can't ban yourself
  await connectDB();
  const user = await User.findById(userId);
  if (!user) return;
  user.banned = !user.banned;
  await user.save();
  revalidatePath("/admin");
}

export async function toggleAdmin(userId: string) {
  const admin = await requireAdmin();
  if (!canModerate(admin)) return;
  if (!isObjectId(userId) || userId === admin.id) return; // can't remove your own admin role
  await connectDB();
  const user = await User.findById(userId);
  if (!user) return;
  user.role = user.role === "admin" ? "student" : "admin";
  await user.save();
  revalidatePath("/admin");
}
