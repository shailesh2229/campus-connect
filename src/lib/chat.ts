import "server-only";
import { Types } from "mongoose";
import { connectDB } from "./db";
import { Conversation, Message, User } from "./models";

type ConvLean = {
  _id: Types.ObjectId;
  members: Types.ObjectId[];
  item?: Types.ObjectId | null;
  lastMessage: string;
  lastMessageAt: Date;
  lastReadAt?: Map<string, Date> | Record<string, Date>;
};

function readAt(conv: ConvLean, userId: string): Date {
  const map = conv.lastReadAt;
  if (!map) return new Date(0);
  const value = map instanceof Map ? map.get(userId) : map[userId];
  return value ? new Date(value) : new Date(0);
}

export type InboxEntry = {
  id: string;
  other: { id: string; name: string; department: string };
  lastMessage: string;
  lastMessageAt: Date;
  unread: number;
};

export async function getInbox(userId: string): Promise<InboxEntry[]> {
  await connectDB();
  const convs = (await Conversation.find({ members: userId })
    .sort({ lastMessageAt: -1 })
    .limit(50)
    .lean()) as unknown as ConvLean[];

  const otherIds = convs.map((c) => c.members.find((m) => String(m) !== userId)).filter(Boolean);
  const users = await User.find({ _id: { $in: otherIds } }, { name: 1, department: 1 }).lean();
  const byId = new Map(users.map((u) => [String(u._id), u]));

  return Promise.all(
    convs.map(async (c) => {
      const otherId = String(c.members.find((m) => String(m) !== userId));
      const other = byId.get(otherId);
      const unread = await Message.countDocuments({
        conversation: c._id,
        sender: { $ne: userId },
        createdAt: { $gt: readAt(c, userId) },
      });
      return {
        id: String(c._id),
        other: { id: otherId, name: other?.name ?? "Deleted user", department: other?.department ?? "" },
        lastMessage: c.lastMessage,
        lastMessageAt: c.lastMessageAt,
        unread,
      };
    }),
  );
}

export async function countUnreadConversations(userId: string) {
  const inbox = await getInbox(userId);
  return inbox.filter((c) => c.unread > 0).length;
}

// Returns the conversation if the user is a member, else null.
export async function getConversationForUser(conversationId: string, userId: string) {
  if (!Types.ObjectId.isValid(conversationId)) return null;
  await connectDB();
  const conv = (await Conversation.findOne({ _id: conversationId, members: userId }).lean()) as unknown as
    | ConvLean
    | null;
  return conv;
}

export async function markRead(conversationId: string, userId: string) {
  await Conversation.updateOne({ _id: conversationId }, { $set: { [`lastReadAt.${userId}`]: new Date() } });
}

export type ChatMessage = { id: string; text: string; senderId: string; createdAt: string };

export async function getMessages(conversationId: string, after?: Date): Promise<ChatMessage[]> {
  const filter: Record<string, unknown> = { conversation: conversationId };
  if (after) filter.createdAt = { $gt: after };
  const msgs = await Message.find(filter).sort({ createdAt: 1 }).limit(after ? 100 : 200).lean();
  return msgs.map((m) => ({
    id: String(m._id),
    text: m.text,
    senderId: String(m.sender),
    createdAt: new Date(m.createdAt as unknown as Date).toISOString(),
  }));
}

export async function sendMessage(conversationId: string, senderId: string, text: string) {
  const msg = await Message.create({ conversation: conversationId, sender: senderId, text });
  await Conversation.updateOne(
    { _id: conversationId },
    {
      $set: {
        lastMessage: text.slice(0, 120),
        lastMessageAt: msg.createdAt,
        [`lastReadAt.${senderId}`]: msg.createdAt,
      },
    },
  );
  return {
    id: String(msg._id),
    text: msg.text,
    senderId,
    createdAt: new Date(msg.createdAt as unknown as Date).toISOString(),
  } satisfies ChatMessage;
}

// Finds the 1-to-1 conversation between two users (about an item, if given), or creates it.
export async function findOrCreateConversation(a: string, b: string, itemId?: string) {
  await connectDB();
  const filter: Record<string, unknown> = { members: { $all: [a, b], $size: 2 } };
  if (itemId) filter.item = itemId;
  const existing = await Conversation.findOne(filter).lean();
  if (existing) return String(existing._id);
  const created = await Conversation.create({ members: [a, b], item: itemId, lastMessageAt: new Date() });
  return String(created._id);
}
