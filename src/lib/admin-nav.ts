export type AdminNavItem = {
  href: string;
  label: string;
};

export type AdminNavSection = {
  title: string;
  items: AdminNavItem[];
};

export const adminNav: AdminNavSection[] = [
  {
    title: "Overview",
    items: [{ href: "/admin", label: "Dashboard" }],
  },
  {
    title: "User Management",
    items: [
      { href: "/admin/managers", label: "Managers" },
      { href: "/admin/deliverymen", label: "Deliverymen" },
      { href: "/admin/customers", label: "Customers" },
      { href: "/admin/receivers", label: "Receivers" },
    ],
  },
  {
    title: "Operations",
    items: [
      { href: "/admin/branches", label: "Branches" },
      { href: "/admin/parcels", label: "Parcels" },
    ],
  },
  {
    title: "Commerce",
    items: [
      { href: "/admin/pricing", label: "Pricing" },
      { href: "/admin/finance", label: "Finance" },
      { href: "/admin/reports", label: "Reports" },
    ],
  },
  {
    title: "Platform",
    items: [
      { href: "/admin/notifications", label: "Notifications" },
      { href: "/admin/settings", label: "System Settings" },
      { href: "/admin/roles", label: "Roles & Permissions" },
      { href: "/admin/audit-logs", label: "Audit Logs" },
      { href: "/admin/backup", label: "Backup" },
    ],
  },
];
