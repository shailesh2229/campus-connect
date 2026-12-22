import type { NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getConversationForUser, getMessages, markRead, sendMessage } from "@/lib/chat";

// GET  /api/conversations/:id/messages?after=<ISO date>  → new messages since that time
// POST /api/conversations/:id/messages  { text }          → send a message
// The chat page calls GET every few seconds ("polling") to show new messages live.

export async function GET(req: NextRequest, ctx: RouteContext<"/api/conversations/[id]/messages">) {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Log in first" }, { status: 401 });
  const conv = await getConversationForUser(id, user.id);
  if (!conv) return Response.json({ error: "Not found" }, { status: 404 });

  const afterParam = req.nextUrl.searchParams.get("after");
  const after = afterParam ? new Date(afterParam) : undefined;
  const messages = await getMessages(id, after && !Number.isNaN(after.getTime()) ? after : undefined);
  if (messages.length) await markRead(id, user.id);
  return Response.json({ messages }, { headers: { "Cache-Control": "no-store" } });
}

const bodySchema = z.object({ text: z.string().trim().min(1).max(1000) });

export async function POST(req: NextRequest, ctx: RouteContext<"/api/conversations/[id]/messages">) {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Log in first" }, { status: 401 });
  const conv = await getConversationForUser(id, user.id);
  if (!conv) return Response.json({ error: "Not found" }, { status: 404 });

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Message must be 1–1000 characters." }, { status: 400 });

  const message = await sendMessage(id, user.id, parsed.data.text);
  return Response.json({ message }, { status: 201 });
}
