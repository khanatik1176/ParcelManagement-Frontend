"use client";

import { UserManagementPage } from "@/components/admin/UserManagementPage";
import { deliverymanService } from "@/services/admin";

export default function DeliverymenPage() {
  return (
    <UserManagementPage
      title="Deliverymen"
      description="Riders assigned to branches for pickup and delivery."
      createLabel="Add deliveryman"
      queryKey="deliverymen"
      service={deliverymanService}
    />
  );
}
