"use client";

import { UserManagementPage } from "@/components/admin/UserManagementPage";
import { customerService } from "@/services/admin";

export default function CustomersPage() {
  return (
    <UserManagementPage
      title="Customers"
      description="Merchant and sender accounts."
      createLabel="Add customer"
      queryKey="customers"
      service={customerService}
    />
  );
}
