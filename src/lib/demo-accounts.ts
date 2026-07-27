export const demoAccounts = [
  {
    role: "Super Admin",
    username: "admin",
    password: "admin123",
    note: "Full platform control · Dhaka HQ",
  },
  {
    role: "Manager · Dhaka",
    username: "manager.dhaka",
    password: "manager123",
    note: "Gulshan Hub operations",
  },
  {
    role: "Manager · Chattogram",
    username: "manager.ctg",
    password: "manager123",
    note: "Agrabad Hub operations",
  },
  {
    role: "Rider · Rafiq",
    username: "rider.rafiq",
    password: "rider123",
    note: "Dhaka Gulshan deliveries",
  },
  {
    role: "Rider · Sabina",
    username: "rider.sabina",
    password: "rider123",
    note: "Dhaka Mirpur deliveries",
  },
  {
    role: "Merchant · Dhaka",
    username: "merchant.dhaka",
    password: "customer123",
    note: "StyleMart seller account",
  },
  {
    role: "Merchant · CTG",
    username: "merchant.ctg",
    password: "customer123",
    note: "BayCraft seller account",
  },
  {
    role: "Receiver · Riya",
    username: "receiver.riya",
    password: "receiver123",
    note: "Track & confirm deliveries",
  },
  {
    role: "Legacy Manager",
    username: "manager1",
    password: "manager123",
    note: "Older demo manager account",
  },
  {
    role: "Legacy Rider",
    username: "rider1",
    password: "rider123",
    note: "Older demo rider account",
  },
] as const;

export const bdCities = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
] as const;

export const bdAreas = [
  "Gulshan",
  "Banani",
  "Dhanmondi",
  "Mirpur",
  "Uttara",
  "Motijheel",
  "Agrabad",
  "GEC",
  "Zindabazar",
] as const;

export const demoTrackingNumbers = [
  "CVBD260727DEMO01",
  "CVBD260727DEMO02",
  "CVBD260727DEMO03",
] as const;
