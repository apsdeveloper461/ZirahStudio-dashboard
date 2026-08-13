export const subcategoryStats = [
  {
    title: "Total Subcategories",
    value: "48",
    change: "+18% from last month",
    up: true,
    tone: "blue" as const,
  },
  {
    title: "Active Subcategories",
    value: "45",
    change: "+20% from last month",
    up: true,
    tone: "green" as const,
  },
  {
    title: "Inactive Subcategories",
    value: "3",
    change: "-25% from last month",
    up: false,
    tone: "red" as const,
  },
  {
    title: "Total Categories",
    value: "11",
    change: "View all categories",
    up: true,
    tone: "purple" as const,
    link: "/categories",
  },
];

export type AdminSubcategory = {
  id: string;
  name: string;
  slug: string;
  parent: string;
  status: "Active" | "Inactive";
  seoScore: number;
  dateAdded: string;
  tone: string;
};

export const adminSubcategories: AdminSubcategory[] = [
  {
    id: "1",
    name: "Push Up Bras",
    slug: "/category/bras/push-up",
    parent: "Bras",
    status: "Active",
    seoScore: 92,
    dateAdded: "12 May 2024, 10:24 AM",
    tone: "#fce7f3",
  },
  {
    id: "2",
    name: "Wirefree Bras",
    slug: "/category/bras/wirefree",
    parent: "Bras",
    status: "Active",
    seoScore: 88,
    dateAdded: "12 May 2024, 10:30 AM",
    tone: "#fce7f3",
  },
  {
    id: "3",
    name: "Lace Bras",
    slug: "/category/bras/lace",
    parent: "Bras",
    status: "Active",
    seoScore: 85,
    dateAdded: "11 May 2024, 04:12 PM",
    tone: "#fce7f3",
  },
  {
    id: "4",
    name: "Bikini",
    slug: "/category/panties/bikini",
    parent: "Panties",
    status: "Active",
    seoScore: 80,
    dateAdded: "10 May 2024, 01:40 PM",
    tone: "#ede9fe",
  },
  {
    id: "5",
    name: "Briefs",
    slug: "/category/panties/briefs",
    parent: "Panties",
    status: "Active",
    seoScore: 76,
    dateAdded: "09 May 2024, 09:05 AM",
    tone: "#ede9fe",
  },
  {
    id: "6",
    name: "Hipsters",
    slug: "/category/panties/hipsters",
    parent: "Panties",
    status: "Active",
    seoScore: 72,
    dateAdded: "08 May 2024, 11:52 AM",
    tone: "#ede9fe",
  },
  {
    id: "7",
    name: "Everyday Sets",
    slug: "/category/lingerie-sets/everyday",
    parent: "Lingerie Sets",
    status: "Active",
    seoScore: 68,
    dateAdded: "07 May 2024, 03:20 PM",
    tone: "#ffedd5",
  },
  {
    id: "8",
    name: "Archive Styles",
    slug: "/category/archive/styles",
    parent: "Archive Essentials",
    status: "Inactive",
    seoScore: 40,
    dateAdded: "02 May 2024, 02:10 PM",
    tone: "#f3f4f6",
  },
];

export const subcategoryTips = [
  "Link every subcategory to a clear parent.",
  "Use short, searchable subcategory names.",
  "Add unique images for better browsing.",
  "Keep SEO scores above 70 when possible.",
  "Hide unused subcategories instead of deleting.",
];
