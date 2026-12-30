"use client";

import AdminConsole from "~/views/admin/admin-console";
import AdminGate from "~/views/admin/admin-gate";
import { useAdminSession } from "~/views/admin/use-admin-session";

export default function AdminPage() {
  const { unlocked } = useAdminSession();
  return unlocked ? <AdminConsole /> : <AdminGate />;
}