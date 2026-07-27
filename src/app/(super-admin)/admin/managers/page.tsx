"use client";

import { UserManagementPage } from "@/components/admin/UserManagementPage";
import { managerService } from "@/services/admin";

export default function ManagersPage() {
  return (
    <UserManagementPage
      title="Managers"
      description="Branch administrators with operational access."
      createLabel="Add manager"
      queryKey="managers"
      service={managerService}
    />
  );
}
