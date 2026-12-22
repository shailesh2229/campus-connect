// Fills the database with demo data.  Run: npm run seed
// Demo logins (local testing only):
//   admin@campus.test   / Demo@1234   (admin)
//   riya@campus.test    / Demo@1234
//   arjun@campus.test   / Demo@1234
//   meera@campus.test   / Demo@1234
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { User, Item, Note, CampusEvent, Conversation, Message, FileBlob, Notification } from "../src/lib/models";
import { rankMatches } from "../src/lib/matching";

const DEMO_PASSWORD = "Demo@1234";

// A tiny valid one-page PDF so notes can be downloaded.
function makePdf(title: string) {
  const text = `BT /F1 20 Tf 60 760 Td (${title.replace(/[()\\]/g, "")}) Tj ET`;
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objs.forEach((o, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((o) => (pdf += `${String(o).padStart(10, "0")} 00000 n \n`));
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, "latin1");
}

const daysFromNow = (d: number, hour = 10) => {
  const date = new Date();
  date.setDate(date.getDate() + d);
  date.setHours(hour, 0, 0, 0);
  return date;
};

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI missing (check .env.local)");
  await mongoose.connect(uri);
  console.log("Connected. Clearing old data…");
  await Promise.all(
    [User, Item, Note, CampusEvent, Conversation, Message, FileBlob, Notification].map((m) => (m as mongoose.Model<unknown>).deleteMany({})),
  );

  // The demo password above is public (this file is on GitHub). On an online database we use a
  // random password nobody knows instead, so no one can log in as the seeded admin.
  // Visitors use the "Try as student / Try as admin" buttons there.
  const local = /^mongodb:\/\/(127\.0\.0\.1|localhost)[:/]/.test(uri);
  const password = local ? DEMO_PASSWORD : randomBytes(24).toString("hex");
  const passwordHash = await bcrypt.hash(password, 10);
  const [admin, riya, arjun, meera] = await User.create([
    { name: "Campus Admin", email: "admin@campus.test", department: "Other", year: 4, role: "admin", passwordHash },
    { name: "Riya Patel", email: "riya@campus.test", department: "Computer Engineering", year: 2, passwordHash },
    { name: "Arjun Mehta", email: "arjun@campus.test", department: "Information Technology", year: 3, passwordHash },
    { name: "Meera Shah", email: "meera@campus.test", department: "CSE (Data Science)", year: 2, passwordHash },
  ]);

  const items = await Item.create([
    {
      kind: "lost", title: "Black boAt earphones", category: "Electronics", location: "Library, 2nd floor",
      description: "Black boAt Airdopes in a small case. Lost near the reading tables after 3 pm.",
      date: daysFromNow(-1), owner: riya._id,
    },
    {
      kind: "found", title: "College ID card – Arjun?", category: "ID / Cards", location: "Canteen",
      description: "Found an ID card on table 4. Name starts with A. Message me with your enrollment number.",
      date: daysFromNow(-2), owner: meera._id,
    },
    {
      kind: "lost", title: "Blue steel water bottle", category: "Bottles", location: "Lab 406",
      description: "Milton blue bottle with stickers. Forgot it after the Python practical.",
      date: daysFromNow(-3), owner: arjun._id,
    },
    {
      kind: "found", title: "Bunch of 3 keys", category: "Keys", location: "Parking area",
      description: "Three keys on a red keychain. Kept safely with me.",
      date: daysFromNow(-5), owner: riya._id, status: "resolved",
    },
    {
      kind: "found", title: "Black earphones in a white case", category: "Electronics", location: "Library",
      description: "boAt earbuds, black, in a white charging case. Found on a reading table, kept at the library desk.",
      date: daysFromNow(0), owner: arjun._id,
    },
    {
      kind: "lost", title: "Casio fx-991 calculator", category: "Electronics", location: "Room 503",
      description: "Grey scientific calculator with my roll number scratched on the back. Left after the Maths-3 exam.",
      date: daysFromNow(-2), owner: meera._id,
    },
    {
      kind: "found", title: "Navy blue Wildcraft backpack", category: "Bags", location: "College bus stop",
      description: "Backpack left on the bench at the bus stop, has a DBMS textbook inside.",
      date: daysFromNow(-1), owner: meera._id,
    },
  ]);

  // Smart matching on the demo data: tell owners of lost items about similar found ones.
  for (const found of items.filter((i) => i.kind === "found" && i.status === "open")) {
    const lostOpen = items.filter((i) => i.kind === "lost" && i.status === "open");
    for (const m of rankMatches(found, lostOpen)) {
      await Notification.create({ user: m.item.owner, item: m.item._id, matchedItem: found._id, score: m.score });
    }
  }

  const notes: { title: string; subject: string; semester: number; owner: mongoose.Types.ObjectId; description: string }[] = [
    { title: "DBMS Unit 3 – Normalization", subject: "DBMS", semester: 3, owner: riya._id, description: "1NF to BCNF with solved examples." },
    { title: "Python OOP cheat sheet", subject: "Python", semester: 3, owner: arjun._id, description: "Classes, inheritance, dunder methods in 2 pages." },
    { title: "FSD-1 JavaScript DOM notes", subject: "Full Stack Development", semester: 3, owner: meera._id, description: "" },
    { title: "Maths-3 Laplace transform formulas", subject: "Mathematics", semester: 3, owner: riya._id, description: "All formulas in one page." },
  ];
  for (const [i, n] of notes.entries()) {
    const data = makePdf(n.title);
    const file = await FileBlob.create({ name: `${n.subject}-notes.pdf`, type: "application/pdf", size: data.length, data, owner: n.owner });
    await Note.create({ ...n, file: file._id, downloads: 12 - i * 3, likes: i === 0 ? [arjun._id, meera._id] : [] });
  }

  await CampusEvent.create([
    {
      title: "Hack the Campus 2027", club: "Coding Club", venue: "Seminar Hall A", startsAt: daysFromNow(4, 9),
      description: "24-hour hackathon. Teams of 2–4. Food and prizes. Bring your laptop!",
      status: "approved", owner: admin._id, attendees: [riya._id, arjun._id],
    },
    {
      title: "Intro to Git & GitHub workshop", club: "Open Source Club", venue: "Lab 406", startsAt: daysFromNow(2, 14),
      description: "Hands-on: commits, branches, pull requests. Beginners welcome.",
      status: "approved", owner: arjun._id, attendees: [meera._id],
    },
    {
      title: "Garba Night practice", club: "Cultural Committee", venue: "Main ground", startsAt: daysFromNow(9, 18),
      description: "Practice session for the annual fest.",
      status: "pending", owner: meera._id,
    },
  ]);

  const conv = await Conversation.create({
    members: [riya._id, meera._id],
    item: items[1]._id,
    lastMessageAt: new Date(),
  });
  const m1 = await Message.create({ conversation: conv._id, sender: riya._id, text: "Hi! Is the ID card name Arjun Mehta?" });
  const m2 = await Message.create({ conversation: conv._id, sender: meera._id, text: "Yes it is! Can you tell him to message me?" });
  conv.lastMessage = m2.text;
  conv.lastMessageAt = m2.createdAt;
  conv.set(`lastReadAt.${riya._id}`, m1.createdAt);
  conv.set(`lastReadAt.${meera._id}`, m2.createdAt);
  await conv.save();

  console.log(
    local
      ? `Done. Demo password for all users: ${DEMO_PASSWORD}`
      : "Done. Online database: demo users got random passwords. Use the Try as student / admin buttons.",
  );
  console.log("Users:", [admin, riya, arjun, meera].map((u) => u.email).join(", "));
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
