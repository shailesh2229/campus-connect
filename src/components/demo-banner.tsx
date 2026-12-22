import { getCurrentUser } from "@/lib/auth";

// Thin notice shown on every page while someone uses a shared demo account.
export async function DemoBanner() {
  const user = await getCurrentUser();
  if (!user?.isDemo) return null;
  return (
    <div className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-800">
      You are using a shared <strong>demo account</strong>. Anything you post is visible to other visitors.
      {user.role === "admin" && " Admin tools are read-only for real users."}
    </div>
  );
}
