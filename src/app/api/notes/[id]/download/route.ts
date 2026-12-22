import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { FileBlob, Note } from "@/lib/models";
import { isObjectId } from "@/lib/utils";
import { toBytes } from "@/lib/files";

// Downloads a note's PDF and counts the download.
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/notes/[id]/download">) {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return new Response("Log in first", { status: 401 });
  if (!isObjectId(id)) return new Response("Not found", { status: 404 });

  await connectDB();
  const note = await Note.findByIdAndUpdate(id, { $inc: { downloads: 1 } }).lean();
  if (!note) return new Response("Not found", { status: 404 });
  const file = await FileBlob.findById(note.file).lean();
  if (!file) return new Response("File missing", { status: 404 });

  const safeName = `${note.title.replace(/[^\w\- ]+/g, "").trim() || "notes"}.pdf`;
  return new Response(toBytes(file.data) as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${safeName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
