export const productStats = [
  {
    title: "Total Products",
    value: "856",
    change: "+12.5%",
    up: true,
    dot: "#14b8a6",
  },
  {
    title: "Active Products",
    value: "732",
    change: "+8.3%",
    up: true,
    dot: "#22c55e",
  },
  {
    title: "Inactive Products",
    value: "124",
    change: "-3.1%",
    up: false,
    dot: "#f59e0b",
  },
  {
    title: "Out of Stock",
    value: "28",
    change: "-1.4%",
    up: false,
    dot: "#3b82f6",
  },
  {
    title: "Avg. Rating",
    value: "4.6 / 5",
    change: "+5.2%",
    up: true,
    dot: "#8b5cf6",
  },
];

export type AdminProduct = {
  id: string;
  name: string;
  size: string;
  color: string;
  sku: string;
  category: string;
  subCategory: string;
  price: number;
  compareAt?: number;
  stock: number;
  stockLabel: "In Stock" | "Low Stock" | "Out of Stock";
  status: "Active" | "Inactive";
  rating: number;
  reviews: number;
  dateAdded: string;
  tone: string;
};

export const adminProducts: AdminProduct[] = [
  {
    id: "1",
    name: "Lace Push Up Bra",
    size: "32B",
    color: "Pink",
    sku: "FB-BRA-1001",
    category: "Bras",
    subCategory: "Push Up",
    price: 29.99,
    compareAt: 39.99,
    stock: 148,
    stockLabel: "In Stock",
    status: "Active",
    rating: 5,
    reviews: 86,
    dateAdded: "12 May 2024, 10:24 AM",
    tone: "#fce7f3",
  },
  {
    id: "2",
    name: "Soft Cotton Brief Pack",
    size: "M",
    color: "Black",
    sku: "FB-PTY-2044",
    category: "Panties",
    subCategory: "Everyday",
    price: 18.5,
    compareAt: 24.0,
    stock: 18,
    stockLabel: "Low Stock",
    status: "Active",
    rating: 4,
    reviews: 42,
    dateAdded: "11 May 2024, 04:12 PM",
    tone: "#ede9fe",
  },
  {
    id: "3",
    name: "Silk Night Lounge Set",
    size: "L",
    color: "Wine",
    sku: "FB-SET-3302",
    category: "Lingerie Sets",
    subCategory: "Nightwear",
    price: 54.0,
    stock: 0,
    stockLabel: "Out of Stock",
    status: "Inactive",
    rating: 5,
    reviews: 31,
    dateAdded: "09 May 2024, 01:40 PM",
    tone: "#ffedd5",
  },
  {
    id: "4",
    name: "Seamless Shapewear Short",
    size: "S",
    color: "Nude",
    sku: "FB-SHP-4411",
    category: "Shapewear",
    subCategory: "Shorts",
    price: 34.99,
    compareAt: 44.99,
    stock: 76,
    stockLabel: "In Stock",
    status: "Active",
    rating: 4,
    reviews: 58,
    dateAdded: "08 May 2024, 09:05 AM",
    tone: "#dcfce7",
  },
  {
    id: "5",
    name: "Everyday Comfort Bra",
    size: "34C",
    color: "Ivory",
    sku: "FB-BRA-1188",
    category: "Bras",
    subCategory: "Wireless",
    price: 26.0,
    stock: 9,
    stockLabel: "Low Stock",
    status: "Active",
    rating: 5,
    reviews: 104,
    dateAdded: "06 May 2024, 11:52 AM",
    tone: "#e0f2fe",
  },
];
