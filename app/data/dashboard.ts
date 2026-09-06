export const stats = [
  {
    title: "Total Orders",
    value: "1,248",
    change: "+18.2%",
    note: "vs last 7 days",
    tone: "pink" as const,
  },
  {
    title: "Total Sales",
    value: "$24,860",
    change: "+22.5%",
    note: "vs last 7 days",
    tone: "purple" as const,
  },
  {
    title: "Total Customers",
    value: "3,542",
    change: "+16.3%",
    note: "vs last 7 days",
    tone: "orange" as const,
  },
  {
    title: "Total Visitors",
    value: "18,756",
    change: "+25.7%",
    note: "vs last 7 days",
    tone: "green" as const,
  },
];

export const salesSeries = [
  { label: "May 12", value: 3200 },
  { label: "May 13", value: 4100 },
  { label: "May 14", value: 2800 },
  { label: "May 15", value: 5200 },
  { label: "May 16", value: 4600 },
  { label: "May 17", value: 6100 },
  { label: "May 18", value: 7200 },
];

export const visitorsSeries = [
  { label: "May 12", value: 2100 },
  { label: "May 13", value: 2800 },
  { label: "May 14", value: 2400 },
  { label: "May 15", value: 3600 },
  { label: "May 16", value: 4200 },
  { label: "May 17", value: 5100 },
  { label: "May 18", value: 5800 },
];

export const topProducts = [
  { name: "Lace Elegance Bra", price: "$2,580", sold: 128, tone: "#fce7f3" },
  { name: "Soft Cotton Brief", price: "$980", sold: 112, tone: "#ede9fe" },
  { name: "Silk Night Set", price: "$3,240", sold: 96, tone: "#ffedd5" },
  { name: "Everyday Comfort Bra", price: "$1,890", sold: 84, tone: "#dcfce7" },
  { name: "Seamless Shapewear", price: "$2,150", sold: 71, tone: "#fce7f3" },
];

export const recentOrders = [
  {
    id: "#ORD-1250",
    customer: "Ayesha Khan",
    amount: "$4,280",
    status: "Completed" as const,
  },
  {
    id: "#ORD-1249",
    customer: "Sara Malik",
    amount: "$1,950",
    status: "Processing" as const,
  },
  {
    id: "#ORD-1248",
    customer: "Hira Raza",
    amount: "$3,120",
    status: "Pending" as const,
  },
  {
    id: "#ORD-1247",
    customer: "Maham Ali",
    amount: "$2,640",
    status: "Completed" as const,
  },
  {
    id: "#ORD-1246",
    customer: "Noor Fatima",
    amount: "$1,480",
    status: "Processing" as const,
  },
];

export const storeActivity = [
  {
    title: "New order #ORD-1250 received",
    time: "2 mins ago",
    type: "order" as const,
  },
  {
    title: "Product “Lace Elegance Bra” updated",
    time: "18 mins ago",
    type: "product" as const,
  },
  {
    title: "Coupon WELCOME20 created",
    time: "1 hour ago",
    type: "coupon" as const,
  },
  {
    title: "Customer Ayesha registered",
    time: "2 hours ago",
    type: "customer" as const,
  },
  {
    title: "Contact message from Sara",
    time: "3 hours ago",
    type: "contact" as const,
  },
];

export const topPages = [
  { name: "Home", visitors: 5860, percent: 31.2 },
  { name: "Shop", visitors: 4120, percent: 22.0 },
  { name: "Product Details", visitors: 2980, percent: 15.9 },
  { name: "Categories", visitors: 2140, percent: 11.4 },
  { name: "About Us", visitors: 1680, percent: 9.0 },
  { name: "Contact", visitors: 980, percent: 5.2 },
];

export type NavItem = {
  label: string;
  href: string;
  icon: string;
  badge?: number;
  children?: { label: string; href: string }[];
};

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/", icon: "dashboard" },
  {
    label: "Products",
    href: "/products",
    icon: "products",
    children: [
      { label: "All Products", href: "/products" },
      { label: "Add New Product", href: "/products/new" },
    ],
  },
  {
    label: "Categories",
    href: "/categories",
    icon: "categories",
    children: [
      { label: "All Categories", href: "/categories" },
      { label: "Add New Category", href: "/categories/new" },
      { label: "Category Order", href: "/categories/order" },
      { label: "Subcategories", href: "/subcategories" },
    ],
  },
  { label: "Orders", href: "/orders", icon: "orders" },
  { label: "Profit", href: "/profit", icon: "profit" },
  { label: "Customers", href: "/customers", icon: "customers" },
  {
    label: "Coupons",
    href: "/coupons",
    icon: "coupons",
    children: [
      { label: "All Coupons", href: "/coupons" },
      { label: "Add New Coupon", href: "/coupons/new" },
      { label: "Usage Report", href: "/coupons/usage" },
    ],
  },
  { label: "Reviews", href: "/reviews", icon: "reviews" },
  { label: "Messages", href: "/messages", icon: "contact" },
  { label: "Sale / Discount", href: "/sales", icon: "sales" },
  {
    label: "Reports",
    href: "/reports",
    icon: "reports",
    children: [
      { label: "Sales Report", href: "/reports" },
      { label: "Order Report", href: "/reports/orders" },
      { label: "Customer Report", href: "/reports/customers" },
      { label: "Product Report", href: "/reports/products" },
      { label: "Coupon Report", href: "/reports/coupons" },
      { label: "Refund Report", href: "/reports/refunds" },
      { label: "Website Visitors", href: "/reports/visitors" },
    ],
  },
  {
    label: "Settings",
    href: "/settings",
    icon: "settings",
    children: [
      { label: "General Settings", href: "/settings" },
      { label: "Store Settings", href: "/settings/store" },
      { label: "Payment Methods", href: "/settings/payment" },
      { label: "Shipping Settings", href: "/settings/shipping" },
      { label: "Tax Settings", href: "/settings/tax" },
      { label: "Email Settings", href: "/settings/email" },
      { label: "SMS Settings", href: "/settings/sms" },
      { label: "Social Media", href: "/settings/social" },
      { label: "SEO Settings", href: "/settings/seo" },
    ],
  },
  { label: "Website Users", href: "/customers", icon: "users" },
  { label: "Logout", href: "#", icon: "logout" },
];

export const quickActions = [
  { label: "Add Product", icon: "product" },
  { label: "Add Category", icon: "category" },
  { label: "Create Coupon", icon: "coupon" },
  { label: "Manage Orders", icon: "orders" },
  { label: "View Website", icon: "website" },
  { label: "Sales & Offers", icon: "sales" },
  { label: "Website Traffic", icon: "traffic" },
  { label: "Settings", icon: "settings" },
];
