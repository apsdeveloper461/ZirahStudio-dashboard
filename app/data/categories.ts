export const categoryStats = [
  {
    title: "Total Categories",
    value: "12",
    change: "+20% from last month",
    up: true,
    tone: "pink" as const,
  },
  {
    title: "Total Subcategories",
    value: "48",
    change: "+18% from last month",
    up: true,
    tone: "blue" as const,
  },
  {
    title: "Active Categories",
    value: "11",
    change: "+10% from last month",
    up: true,
    tone: "green" as const,
  },
  {
    title: "Inactive Categories",
    value: "1",
    change: "-50% from last month",
    up: false,
    tone: "orange" as const,
  },
];

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  parent: string | null;
  subcategories: number;
  status: "Active" | "Inactive";
  seoScore: number;
  dateAdded: string;
  tone: string;
};

export const adminCategories: AdminCategory[] = [
  {
    id: "1",
    name: "Bras",
    slug: "/category/bras",
    parent: null,
    subcategories: 12,
    status: "Active",
    seoScore: 92,
    dateAdded: "12 May 2024, 10:24 AM",
    tone: "#fce7f3",
  },
  {
    id: "2",
    name: "Panties",
    slug: "/category/panties",
    parent: null,
    subcategories: 10,
    status: "Active",
    seoScore: 88,
    dateAdded: "12 May 2024, 10:30 AM",
    tone: "#ede9fe",
  },
  {
    id: "3",
    name: "Lingerie Sets",
    slug: "/category/lingerie-sets",
    parent: null,
    subcategories: 8,
    status: "Active",
    seoScore: 85,
    dateAdded: "11 May 2024, 04:12 PM",
    tone: "#ffedd5",
  },
  {
    id: "4",
    name: "Shapewear",
    slug: "/category/shapewear",
    parent: null,
    subcategories: 6,
    status: "Active",
    seoScore: 78,
    dateAdded: "10 May 2024, 01:40 PM",
    tone: "#dcfce7",
  },
  {
    id: "5",
    name: "Sleepwear",
    slug: "/category/sleepwear",
    parent: null,
    subcategories: 5,
    status: "Active",
    seoScore: 74,
    dateAdded: "09 May 2024, 09:05 AM",
    tone: "#e0f2fe",
  },
  {
    id: "6",
    name: "Sports Bras",
    slug: "/category/sports-bras",
    parent: "Bras",
    subcategories: 4,
    status: "Active",
    seoScore: 65,
    dateAdded: "08 May 2024, 11:52 AM",
    tone: "#fce7f3",
  },
  {
    id: "7",
    name: "Archive Essentials",
    slug: "/category/archive",
    parent: null,
    subcategories: 0,
    status: "Inactive",
    seoScore: 42,
    dateAdded: "02 May 2024, 03:20 PM",
    tone: "#f3f4f6",
  },
];

export const categoryTips = [
  "Create clear and specific category names.",
  "Add relevant images for every category.",
  "Keep SEO titles short and keyword rich.",
  "Use subcategories for better browsing.",
  "Hide unused categories instead of deleting.",
];
