"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { canManage, canModerate, requireAdmin, requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { CampusEvent } from "@/lib/models";
import { isObjectId, formValues, type FormState } from "@/lib/utils";

const eventSchema = z.object({
  title: z.string().trim().min(3, "Title is too short.").max(100),
  club: z.string().trim().max(60).optional().default(""),
  venue: z.string().trim().min(2, "Enter the venue.").max(80),
  startsAt: z.coerce
    .date("Pick a date and time.")
    .refine((d) => d.getTime() > Date.now(), "Event must be in the future."),
  description: z.string().trim().min(10, "Describe the event (10+ characters).").max(1500),
});

export async function createEvent(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const user = await requireUser();
  const raw = Object.fromEntries(formData) as Record<string, string>;
  // <input type="datetime-local"> has no timezone; the browser sends its offset alongside.
  if (raw.startsAt && raw.tzOffset) {
    const offset = Number(raw.tzOffset);
    const local = new Date(`${raw.startsAt}:00Z`);
    if (!Number.isNaN(local.getTime()) && Number.isFinite(offset)) {
      raw.startsAt = new Date(local.getTime() + offset * 60_000).toISOString();
    }
  }
  const parsed = eventSchema.safeParse(raw);
  if (!parsed.success) return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };

  await connectDB();
  // Admin events go live at once; student events wait for approval.
  await CampusEvent.create({
    ...parsed.data,
    owner: user.id,
    status: canModerate(user) ? "approved" : "pending",
    attendees: [user.id],
  });
  revalidatePath("/events");
  redirect(canModerate(user) ? "/events" : "/events?tab=mine");
}

export async function toggleRsvp(eventId: string) {
  const user = await requireUser();
  if (!isObjectId(eventId)) return;
  await connectDB();
  const going = await CampusEvent.exists({ _id: eventId, attendees: user.id });
  await CampusEvent.updateOne(
    { _id: eventId, status: "approved" },
    going ? { $pull: { attendees: user.id } } : { $addToSet: { attendees: user.id } },
  );
  revalidatePath("/events");
}

export async function setEventStatus(eventId: string, status: "approved" | "rejected") {
  const admin = await requireAdmin();
  if (!isObjectId(eventId) || (status !== "approved" && status !== "rejected")) return;
  await connectDB();
  const event = await CampusEvent.findById(eventId).populate<{ owner: { isDemo?: boolean } | null }>("owner", "isDemo");
  if (!event) return;
  // The demo admin may only moderate events proposed by demo accounts.
  if (!canModerate(admin) && !event.owner?.isDemo) return;
  event.status = status;
  await event.save();
  revalidatePath("/events");
  revalidatePath("/admin");
}

export async function deleteEvent(eventId: string) {
  const user = await requireUser();
  if (!isObjectId(eventId)) return;
  await connectDB();
  const event = await CampusEvent.findById(eventId);
  if (!event) return;
  if (!canManage(user, String(event.owner))) return;
  await event.deleteOne();
  revalidatePath("/events");
}
