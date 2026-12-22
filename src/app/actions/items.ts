"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { canManage, requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Item, FileBlob, Notification } from "@/lib/models";
import { saveUpload, hasFile } from "@/lib/files";
import { findOrCreateConversation } from "@/lib/chat";
import { notifyMatches } from "@/lib/queries";
import { ITEM_CATEGORIES, MAX_PHOTO_BYTES, PHOTO_TYPES } from "@/lib/constants";
import { isObjectId, formValues, type FormState } from "@/lib/utils";

const itemSchema = z.object({
  kind: z.enum(["lost", "found"], "Choose lost or found."),
  title: z.string().trim().min(3, "Title is too short.").max(80),
  description: z.string().trim().min(10, "Add a few more details (10+ characters).").max(1000),
  category: z.enum(ITEM_CATEGORIES, "Pick a category."),
  location: z.string().trim().min(2, "Where was it?").max(80),
  date: z.coerce
    .date("Pick a date.")
    .refine((d) => d.getTime() <= Date.now() + 86_400_000, "Date can't be in the future."),
});

export async function createItem(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const user = await requireUser();
  const parsed = itemSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };

  await connectDB();
  let photo: string | undefined;
  const upload = formData.get("photo");
  if (hasFile(upload)) {
    const saved = await saveUpload(upload, user.id, {
      types: PHOTO_TYPES,
      maxBytes: MAX_PHOTO_BYTES,
      label: "Photo",
    });
    if ("error" in saved) return { values, fieldErrors: { photo: [saved.error] } };
    photo = saved.id;
  }

  const item = await Item.create({ ...parsed.data, photo, owner: user.id });
  try {
    await notifyMatches(String(item._id));
  } catch (err) {
    console.error("Could not send match notifications", err); // the post itself is saved, so carry on
  }
  revalidatePath("/lost-found");
  redirect(`/lost-found/${item._id}`);
}

async function ownItemOrAdmin(itemId: string) {
  const user = await requireUser();
  if (!isObjectId(itemId)) return null;
  await connectDB();
  const item = await Item.findById(itemId);
  if (!item) return null;
  if (!canManage(user, String(item.owner))) return null;
  return item;
}

export async function toggleResolved(itemId: string) {
  const item = await ownItemOrAdmin(itemId);
  if (!item) return;
  item.status = item.status === "open" ? "resolved" : "open";
  await item.save();
  revalidatePath(`/lost-found/${itemId}`);
  revalidatePath("/lost-found");
}

export async function deleteItem(itemId: string) {
  const item = await ownItemOrAdmin(itemId);
  if (!item) return;
  if (item.photo) await FileBlob.deleteOne({ _id: item.photo });
  await Notification.deleteMany({ $or: [{ item: item._id }, { matchedItem: item._id }] });
  await item.deleteOne();
  revalidatePath("/lost-found");
  redirect("/lost-found");
}

// "Message owner" button: opens (or creates) a chat about this item.
export async function contactOwner(itemId: string) {
  const user = await requireUser();
  if (!isObjectId(itemId)) redirect("/lost-found");
  await connectDB();
  const item = await Item.findById(itemId).lean();
  if (!item) redirect("/lost-found");
  const ownerId = String(item.owner);
  if (ownerId === user.id) redirect(`/lost-found/${itemId}`);
  const convId = await findOrCreateConversation(user.id, ownerId, itemId);
  redirect(`/messages/${convId}`);
}
