"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Notification } from "@/lib/models";
import { isObjectId } from "@/lib/utils";

// Clicking a notification marks it read and opens the matching post.
export async function openNotification(notificationId: string) {
  const user = await requireUser();
  if (!isObjectId(notificationId)) redirect("/notifications");
  await connectDB();
  const n = await Notification.findOneAndUpdate(
    { _id: notificationId, user: user.id },
    { read: true },
    { returnDocument: "after" },
  ).lean();
  if (!n) redirect("/notifications");
  revalidatePath("/notifications");
  redirect(`/lost-found/${n.matchedItem}`);
}

export async function markAllNotificationsRead() {
  const user = await requireUser();
  await connectDB();
  await Notification.updateMany({ user: user.id, read: false }, { read: true });
  revalidatePath("/notifications");
}
