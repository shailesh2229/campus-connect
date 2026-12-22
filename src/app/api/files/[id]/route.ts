import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { FileBlob } from "@/lib/models";
import { isObjectId } from "@/lib/utils";
import { toBytes } from "@/lib/files";

// Serves photos stored in MongoDB. Only logged-in users can see them.
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/files/[id]">) {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return new Response("Log in first", { status: 401 });
  if (!isObjectId(id)) return new Response("Not found", { status: 404 });

  await connectDB();
  const file = await FileBlob.findById(id).lean();
  if (!file || !file.type.startsWith("image/")) return new Response("Not found", { status: 404 });

  return new Response(toBytes(file.data) as BodyInit, {
    headers: {
      "Content-Type": file.type,
      "Cache-Control": "private, max-age=86400, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
