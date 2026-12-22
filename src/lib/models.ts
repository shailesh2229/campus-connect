import { Schema, deleteModel, model, models, type Model, Types } from "mongoose";

// Plain TypeScript shapes for each collection. Writing them by hand keeps
// type-checking fast (Mongoose's automatic inference is very heavy).
export interface IUser {
  name: string;
  email: string;
  passwordHash: string;
  department: string;
  year: number;
  role: "student" | "admin";
  banned: boolean;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IFile {
  name: string;
  type: string;
  size: number;
  data: Buffer;
  owner: Types.ObjectId;
  createdAt: Date;
}

export interface IItem {
  kind: "lost" | "found";
  title: string;
  description: string;
  category: string;
  location: string;
  date: Date;
  photo?: Types.ObjectId | null;
  status: "open" | "resolved";
  owner: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface INote {
  title: string;
  subject: string;
  semester: number;
  description: string;
  file: Types.ObjectId;
  downloads: number;
  likes: Types.ObjectId[];
  owner: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IEvent {
  title: string;
  description: string;
  venue: string;
  startsAt: Date;
  club: string;
  status: "pending" | "approved" | "rejected";
  attendees: Types.ObjectId[];
  owner: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IConversation {
  members: Types.ObjectId[];
  item?: Types.ObjectId | null;
  lastMessage: string;
  lastMessageAt: Date;
  lastReadAt: Map<string, Date>;
  createdAt: Date;
}

export interface IMessage {
  conversation: Types.ObjectId;
  sender: Types.ObjectId;
  text: string;
  createdAt: Date;
}

const { ObjectId } = Schema.Types;

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    department: { type: String, required: true },
    year: { type: Number, min: 1, max: 4, required: true },
    role: { type: String, enum: ["student", "admin"], default: "student" },
    banned: { type: Boolean, default: false },
    // Guest accounts used by the "Try the demo" buttons. They have no usable password.
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const fileSchema = new Schema<IFile>(
  {
    name: { type: String, required: true },
    type: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
    owner: { type: ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

const itemSchema = new Schema<IItem>(
  {
    kind: { type: String, enum: ["lost", "found"], required: true },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    category: { type: String, required: true },
    location: { type: String, required: true, trim: true, maxlength: 80 },
    date: { type: Date, required: true },
    photo: { type: ObjectId, ref: "File" },
    status: { type: String, enum: ["open", "resolved"], default: "open" },
    owner: { type: ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);
itemSchema.index({ status: 1, createdAt: -1 });

const noteSchema = new Schema<INote>(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    subject: { type: String, required: true, trim: true, maxlength: 60 },
    semester: { type: Number, min: 1, max: 8, required: true },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    file: { type: ObjectId, ref: "File", required: true },
    downloads: { type: Number, default: 0 },
    likes: [{ type: ObjectId, ref: "User" }],
    owner: { type: ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

const eventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 1500 },
    venue: { type: String, required: true, trim: true, maxlength: 80 },
    startsAt: { type: Date, required: true },
    club: { type: String, trim: true, maxlength: 60, default: "" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    attendees: [{ type: ObjectId, ref: "User" }],
    owner: { type: ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);
eventSchema.index({ status: 1, startsAt: 1 });

const conversationSchema = new Schema<IConversation>(
  {
    members: [{ type: ObjectId, ref: "User", required: true }],
    item: { type: ObjectId, ref: "Item" },
    lastMessage: { type: String, default: "" },
    lastMessageAt: { type: Date, default: Date.now },
    lastReadAt: { type: Map, of: Date, default: {} },
  },
  { timestamps: true },
);
conversationSchema.index({ members: 1, lastMessageAt: -1 });

const messageSchema = new Schema<IMessage>(
  {
    conversation: { type: ObjectId, ref: "Conversation", required: true },
    sender: { type: ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true },
);
messageSchema.index({ conversation: 1, createdAt: 1 });

export interface INotification {
  user: Types.ObjectId; // who should see it
  kind: "match";
  item: Types.ObjectId; // the user's own post
  matchedItem: Types.ObjectId; // the new post that may be the same object
  score: number;
  read: boolean;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    user: { type: ObjectId, ref: "User", required: true },
    kind: { type: String, enum: ["match"], default: "match" },
    item: { type: ObjectId, ref: "Item", required: true },
    matchedItem: { type: ObjectId, ref: "Item", required: true },
    score: { type: Number, default: 0 },
    read: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
notificationSchema.index({ user: 1, createdAt: -1 });
// Never tell someone about the same pair twice.
notificationSchema.index({ user: 1, item: 1, matchedItem: 1 }, { unique: true });

function getModel<T>(name: string, schema: Schema<T>): Model<T> {
  // In dev, hot reload re-runs this file: rebuild the model so schema edits take effect.
  if (process.env.NODE_ENV !== "production" && models[name]) deleteModel(name);
  return (models[name] as Model<T> | undefined) ?? model<T>(name, schema);
}

export const User = getModel("User", userSchema);
export const FileBlob = getModel("File", fileSchema);
export const Item = getModel("Item", itemSchema);
export const Note = getModel("Note", noteSchema);
export const CampusEvent = getModel("Event", eventSchema);
export const Conversation = getModel("Conversation", conversationSchema);
export const Message = getModel("Message", messageSchema);
export const Notification = getModel("Notification", notificationSchema);
