"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";
import { createSession, deleteSession } from "@/lib/session";
import { DEPARTMENTS } from "@/lib/constants";
import { ensureDemoPendingEvent, ensureDemoUser, guestLoginEnabled, type DemoRole } from "@/lib/demo";
import { formValues, type FormState } from "@/lib/utils";

const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(60),
  email: z.email("Enter a valid email.").trim().toLowerCase(),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .regex(/[a-zA-Z]/, "Add at least one letter.")
    .regex(/[0-9]/, "Add at least one number."),
  department: z.enum(DEPARTMENTS, "Pick your department."),
  year: z.coerce.number().int().min(1, "Pick your year.").max(4),
});

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const { name, email, password, department, year } = parsed.data;

  await connectDB();
  if (await User.exists({ email })) {
    return { values, fieldErrors: { email: ["An account with this email already exists."] } };
  }
  const user = await User.create({
    name,
    email,
    department,
    year,
    passwordHash: await bcrypt.hash(password, 10),
  });
  await createSession({ userId: String(user._id), role: "student" });
  redirect("/dashboard");
}

const loginSchema = z.object({
  email: z.email("Enter a valid email.").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password."),
});

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  await connectDB();
  const user = await User.findOne({ email: parsed.data.email });
  // Same message for "no user" and "wrong password" so emails can't be guessed.
  if (!user || user.isDemo || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return { values, error: "Wrong email or password." };
  }
  if (user.banned) {
    return { values, error: "This account has been blocked by an admin." };
  }
  await createSession({ userId: String(user._id), role: user.role === "admin" ? "admin" : "student" });
  redirect(user.role === "admin" ? "/admin" : "/dashboard");
}

// "Try the demo" buttons: sign in as a shared guest account without a password.
export async function guestLogin(role: DemoRole) {
  if (!guestLoginEnabled() || (role !== "student" && role !== "admin")) redirect("/login");
  const user = await ensureDemoUser(role);
  if (role === "admin") await ensureDemoPendingEvent();
  await createSession({ userId: String(user._id), role });
  redirect(role === "admin" ? "/admin" : "/dashboard");
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
