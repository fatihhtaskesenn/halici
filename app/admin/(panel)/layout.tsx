import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminUser } from "@/features/auth/session";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireAdminUser();
  return <AdminShell user={user}>{children}</AdminShell>;
}
