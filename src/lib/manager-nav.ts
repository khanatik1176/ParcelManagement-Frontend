export type ManagerNavSection = {
  title: string;
  items: Array<{ href: string; label: string }>;
};

export const managerNav: ManagerNavSection[] = [
  {
    title: "Overview",
    items: [{ href: "/manager", label: "Dashboard" }],
  },
  {
    title: "Operations",
    items: [
      { href: "/manager/parcels", label: "Parcels" },
      { href: "/manager/pickups", label: "Pickups" },
      { href: "/manager/assignments", label: "Assignments" },
      { href: "/manager/monitoring", label: "Monitoring" },
    ],
  },
  {
    title: "People",
    items: [{ href: "/manager/customers", label: "Customers" }],
  },
  {
    title: "Branch",
    items: [
      { href: "/manager/cod", label: "COD" },
      { href: "/manager/reports", label: "Reports" },
      { href: "/manager/inventory", label: "Inventory" },
      { href: "/manager/complaints", label: "Complaints" },
    ],
  },
];
