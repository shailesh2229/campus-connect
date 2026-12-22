"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { canManage, requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { FileBlob, Note } from "@/lib/models";
import { hasFile, saveUpload } from "@/lib/files";
import { MAX_NOTE_BYTES, NOTE_TYPES } from "@/lib/constants";
import { isObjectId, formValues, type FormState } from "@/lib/utils";

const noteSchema = z.object({
  title: z.string().trim().min(3, "Title is too short.").max(100),
  subject: z.string().trim().min(2, "Enter the subject.").max(60),
  semester: z.coerce.number().int().min(1, "Pick a semester.").max(8),
  description: z.string().trim().max(500).optional().default(""),
});

export async function createNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const user = await requireUser();
  const parsed = noteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };

  const upload = formData.get("file");
  if (!hasFile(upload)) return { values, fieldErrors: { file: ["Choose a PDF file."] } };

  await connectDB();
  const saved = await saveUpload(upload, user.id, { types: NOTE_TYPES, maxBytes: MAX_NOTE_BYTES, label: "Notes file" });
  if ("error" in saved) return { values, fieldErrors: { file: [saved.error] } };

  await Note.create({ ...parsed.data, file: saved.id, owner: user.id });
  revalidatePath("/notes");
  redirect("/notes");
}

export async function toggleLike(noteId: string) {
  const user = await requireUser();
  if (!isObjectId(noteId)) return;
  await connectDB();
  const liked = await Note.exists({ _id: noteId, likes: user.id });
  await Note.updateOne({ _id: noteId }, liked ? { $pull: { likes: user.id } } : { $addToSet: { likes: user.id } });
  revalidatePath("/notes");
}

export async function deleteNote(noteId: string) {
  const user = await requireUser();
  if (!isObjectId(noteId)) return;
  await connectDB();
  const note = await Note.findById(noteId);
  if (!note) return;
  if (!canManage(user, String(note.owner))) return;
  await FileBlob.deleteOne({ _id: note.file });
  await note.deleteOne();
  revalidatePath("/notes");
}
