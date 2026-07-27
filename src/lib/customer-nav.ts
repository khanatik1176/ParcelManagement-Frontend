export const customerNav = [
  { title: "Overview", items: [{ href: "/customer", label: "Dashboard" }] },
  {
    title: "Parcels",
    items: [
      { href: "/customer/parcels", label: "My Parcels" },
      { href: "/customer/pickups", label: "Pickup Requests" },
    ],
  },
  {
    title: "Account",
    items: [
      { href: "/customer/payments", label: "Payments" },
      { href: "/customer/profile", label: "Profile" },
      { href: "/customer/support", label: "Support" },
      { href: "/customer/notifications", label: "Notifications" },
    ],
  },
];
