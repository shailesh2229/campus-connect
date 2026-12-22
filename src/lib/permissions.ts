// Who may change what. Pure functions (no database), shared by actions and pages.

export type Actor = { id: string; role: "student" | "admin"; isDemo: boolean };

// A real admin can manage everything. The demo admin is "look, don't touch":
// it can only change things that belong to demo accounts, so visitors trying
// the demo can never block real users or delete real posts.
export function canModerate(user: Actor) {
  return user.role === "admin" && !user.isDemo;
}

/** Owners can manage their own posts; real admins can manage anyone's. */
export function canManage(user: Actor, ownerId: string) {
  return ownerId === user.id || canModerate(user);
}

/** "riya.shah@college.edu" -> "r•••@college.edu" */
export function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 1)}•••@${domain ?? ""}`;
}
