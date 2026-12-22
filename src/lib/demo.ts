import "server-only";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { connectDB } from "./db";
import { CampusEvent, User } from "./models";

export type DemoRole = "student" | "admin";

const DEMO_ACCOUNTS: Record<DemoRole, { name: string; email: string; department: string; year: number }> = {
  student: { name: "Guest Student", email: "guest.student@demo.campus.test", department: "Computer Engineering", year: 2 },
  admin: { name: "Guest Admin", email: "guest.admin@demo.campus.test", department: "Computer Engineering", year: 4 },
};

// Guest login is on unless the deployment turns it off with ENABLE_GUEST_LOGIN=false.
export function guestLoginEnabled() {
  return process.env.ENABLE_GUEST_LOGIN !== "false";
}

// Finds the shared demo account, or creates it the first time someone clicks "Try the demo".
export async function ensureDemoUser(role: DemoRole) {
  await connectDB();
  const info = DEMO_ACCOUNTS[role];
  const existing = await User.findOne({ email: info.email });
  if (existing) {
    // Keep it a working demo even if something changed it.
    if (existing.banned || existing.role !== role || !existing.isDemo) {
      existing.banned = false;
      existing.role = role;
      existing.isDemo = true;
      await existing.save();
    }
    return existing;
  }
  // Random password nobody knows: demo accounts can only be entered through the guest button.
  const passwordHash = await bcrypt.hash(randomBytes(32).toString("hex"), 10);
  return User.create({ ...info, role, isDemo: true, passwordHash });
}

// Gives the demo admin something to approve: one pending event made by the guest student.
export async function ensureDemoPendingEvent() {
  const student = await ensureDemoUser("student");
  const already = await CampusEvent.exists({ owner: student._id, status: "pending" });
  if (already) return;
  const startsAt = new Date();
  startsAt.setDate(startsAt.getDate() + 5);
  startsAt.setHours(16, 0, 0, 0);
  await CampusEvent.create({
    title: "Demo: Beginner web dev meetup",
    description: "A sample event proposed by the guest student. Approve or reject it to see how moderation works.",
    venue: "Lab 204",
    club: "Coding Club",
    startsAt,
    owner: student._id,
    status: "pending",
    attendees: [student._id],
  });
}
