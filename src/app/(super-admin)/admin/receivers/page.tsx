"use client";

import { UserManagementPage } from "@/components/admin/UserManagementPage";
import { receiverAdminService } from "@/services/admin";

export default function ReceiversPage() {
  return (
    <UserManagementPage
      title="Receivers"
      description="Recipient accounts that can track and confirm deliveries."
      createLabel="Add receiver"
      queryKey="receivers"
      service={receiverAdminService}
      showBranch={false}
    />
  );
}
