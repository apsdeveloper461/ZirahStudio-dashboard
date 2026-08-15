export const PAKISTAN = "Pakistan" as const;
export const PROVINCES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Jammu & Kashmir",
] as const;

export type CustomerStatus = "Active" | "Inactive" | "Blocked";
export type CustomerOrderStatus =
  | "New"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export type CustomerOrder = {
  id: string;
  date: string;
  status: CustomerOrderStatus;
  total: number;
  payment: "COD" | "JazzCash" | "EasyPaisa" | "Card";
  items: string;
  coupon?: string;
};

export type CustomerCoupon = {
  code: string;
  discount: string;
  date: string;
  orderId: string;
};

export type CustomerReview = {
  product: string;
  rating: number;
  date: string;
  comment: string;
  tone: string;
};

export type PendingReview = {
  product: string;
  purchasedOn: string;
  orderId: string;
  tone: string;
};

export type CustomerAddress = {
  label: string;
  line: string;
  city: string;
  postalCode: string;
  province: string;
  country: typeof PAKISTAN;
};

export type CustomerActivity = {
  title: string;
  detail: string;
  date: string;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  photo: string;
  status: CustomerStatus;
  joined: string;
  address: string;
  city: string;
  postalCode: string;
  province: string;
  country: typeof PAKISTAN;
  orders: CustomerOrder[];
  coupons: CustomerCoupon[];
  reviews: CustomerReview[];
  pendingReviews: PendingReview[];
  addresses: CustomerAddress[];
  activity: CustomerActivity[];
  categories: { name: string; count: number }[];
  note?: string;
};

export function customerStats(customer: Customer) {
  const delivered = customer.orders.filter((o) => o.status === "Delivered");
  const cancelled = customer.orders.filter((o) => o.status === "Cancelled");
  const pending = customer.orders.filter(
    (o) => o.status !== "Delivered" && o.status !== "Cancelled",
  );
  const spent = customer.orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  return {
    totalOrders: customer.orders.length,
    spent,
    delivered: delivered.length,
    cancelled: cancelled.length,
    pending: pending.length,
    coupons: customer.coupons.length,
    reviews: customer.reviews.length,
    pendingReviews: customer.pendingReviews.length,
    deliveredOrders: delivered,
    cancelledOrders: cancelled,
    pendingOrders: pending,
  };
}

export const adminCustomers: Customer[] = [
  {
    id: "CUST-0001245",
    name: "Ayesha Khan",
    email: "ayesha.khan@gmail.com",
    phone: "0321-1234567",
    photo: "https://randomuser.me/api/portraits/women/65.jpg",
    status: "Active",
    joined: "15 Jan 2024",
    address: "House # 123, Street 5, Block A, DHA Phase 2",
    city: "Lahore",
    postalCode: "54000",
    province: "Punjab",
    country: PAKISTAN,
    categories: [
      { name: "Bras", count: 6 },
      { name: "Panties", count: 5 },
      { name: "Lingerie Sets", count: 3 },
      { name: "Shapewear", count: 2 },
    ],
    note: "Prefers evening delivery. VIP customer.",
    orders: [
      { id: "FBZ-12548", date: "14 Aug 2026", status: "New", total: 4850, payment: "COD", items: "3 items · Bra, Bra, Panty", coupon: "WELCOME10" },
      { id: "FBZ-12490", date: "02 Aug 2026", status: "Delivered", total: 3240, payment: "JazzCash", items: "Silk Night Set" },
      { id: "FBZ-12411", date: "18 Jul 2026", status: "Delivered", total: 2580, payment: "EasyPaisa", items: "Lace Elegance Bra", coupon: "SAVE20" },
      { id: "FBZ-12380", date: "01 Jul 2026", status: "Cancelled", total: 1890, payment: "COD", items: "Everyday Comfort Bra" },
      { id: "FBZ-12302", date: "12 Jun 2026", status: "Delivered", total: 2150, payment: "Card", items: "Seamless Shapewear" },
      { id: "FBZ-12255", date: "28 May 2026", status: "Delivered", total: 1940, payment: "JazzCash", items: "Cotton T-Shirt Bra + Panty" },
      { id: "FBZ-12190", date: "09 May 2026", status: "Delivered", total: 1290, payment: "COD", items: "Hipster Panty 3-Pack", coupon: "FREESHIP" },
      { id: "FBZ-12110", date: "21 Apr 2026", status: "Delivered", total: 2580, payment: "EasyPaisa", items: "Lace Push Up Bra" },
      { id: "FBZ-12044", date: "03 Apr 2026", status: "Cancelled", total: 1450, payment: "COD", items: "Cotton T-Shirt Bra" },
      { id: "FBZ-11980", date: "15 Mar 2026", status: "Delivered", total: 3240, payment: "JazzCash", items: "Silk Night Set" },
      { id: "FBZ-11820", date: "20 Feb 2026", status: "Delivered", total: 980, payment: "COD", items: "Soft Cotton Brief Pack" },
      { id: "FBZ-11701", date: "15 Jan 2026", status: "Delivered", total: 2150, payment: "Card", items: "Seamless Shapewear" },
    ],
    coupons: [
      { code: "WELCOME10", discount: "10% off", date: "14 Aug 2026", orderId: "FBZ-12548" },
      { code: "SAVE20", discount: "Rs. 400", date: "18 Jul 2026", orderId: "FBZ-12411" },
      { code: "FREESHIP", discount: "Free shipping", date: "09 May 2026", orderId: "FBZ-12190" },
    ],
    reviews: [
      { product: "Lace Elegance Bra", rating: 5, date: "22 Jul 2026", comment: "Soft and perfect fit.", tone: "#fce7f3" },
      { product: "Silk Night Set", rating: 5, date: "08 Aug 2026", comment: "Loved the fabric.", tone: "#ede9fe" },
      { product: "Seamless Shapewear", rating: 4, date: "18 Jun 2026", comment: "Good hold, a bit tight.", tone: "#dcfce7" },
      { product: "Cotton T-Shirt Bra", rating: 5, date: "02 Jun 2026", comment: "Everyday wear favourite.", tone: "#ffedd5" },
      { product: "Hipster Panty 3-Pack", rating: 4, date: "16 May 2026", comment: "Comfortable pack.", tone: "#fce7f3" },
      { product: "Lace Push Up Bra", rating: 5, date: "28 Apr 2026", comment: "Nice lift and colour.", tone: "#fee2e2" },
      { product: "Soft Cotton Brief Pack", rating: 4, date: "01 Mar 2026", comment: "Soft cotton, true size.", tone: "#e0f2fe" },
    ],
    pendingReviews: [
      { product: "Lace Push Up Bra", purchasedOn: "14 Aug 2026", orderId: "FBZ-12548", tone: "#fce7f3" },
      { product: "Cotton T-Shirt Bra", purchasedOn: "14 Aug 2026", orderId: "FBZ-12548", tone: "#ffedd5" },
      { product: "Seamless Hipster Panty", purchasedOn: "14 Aug 2026", orderId: "FBZ-12548", tone: "#ede9fe" },
      { product: "Cotton T-Shirt Bra + Panty", purchasedOn: "28 May 2026", orderId: "FBZ-12255", tone: "#ffedd5" },
    ],
    addresses: [
      {
        label: "Home",
        line: "House # 123, Street 5, Block A, DHA Phase 2",
        city: "Lahore",
        postalCode: "54000",
        province: "Punjab",
        country: PAKISTAN,
      },
      {
        label: "Office",
        line: "Office 8, MM Alam Road, Gulberg III",
        city: "Lahore",
        postalCode: "54660",
        province: "Punjab",
        country: PAKISTAN,
      },
    ],
    activity: [
      { title: "Order placed", detail: "#FBZ-12548 · 3 items", date: "14 Aug 2026" },
      { title: "Coupon used", detail: "WELCOME10 on #FBZ-12548", date: "14 Aug 2026" },
      { title: "Review given", detail: "Silk Night Set · 5 stars", date: "08 Aug 2026" },
      { title: "Order delivered", detail: "#FBZ-12490", date: "06 Aug 2026" },
      { title: "Order cancelled", detail: "#FBZ-12380 · wrong size", date: "01 Jul 2026" },
    ],
  },
  {
    id: "CUST-0001244",
    name: "Sara Malik",
    email: "sara.malik@email.com",
    phone: "0321-5550198",
    photo: "https://randomuser.me/api/portraits/women/44.jpg",
    status: "Active",
    joined: "03 Mar 2024",
    address: "Flat 12, Gulberg III",
    city: "Lahore",
    postalCode: "54660",
    province: "Punjab",
    country: PAKISTAN,
    categories: [
      { name: "Lingerie Sets", count: 2 },
      { name: "Bras", count: 1 },
    ],
    orders: [
      { id: "FBZ-12547", date: "14 Aug 2026", status: "Processing", total: 3290, payment: "JazzCash", items: "Silk Night Set", coupon: "SAVE20" },
      { id: "FBZ-12201", date: "11 May 2026", status: "Delivered", total: 2580, payment: "COD", items: "Lace Elegance Bra" },
      { id: "FBZ-11888", date: "02 Feb 2026", status: "Delivered", total: 3240, payment: "EasyPaisa", items: "Silk Night Set" },
    ],
    coupons: [
      { code: "SAVE20", discount: "Rs. 150", date: "14 Aug 2026", orderId: "FBZ-12547" },
    ],
    reviews: [
      { product: "Lace Elegance Bra", rating: 5, date: "18 May 2026", comment: "Beautiful lace.", tone: "#fce7f3" },
    ],
    pendingReviews: [
      { product: "Silk Night Set", purchasedOn: "14 Aug 2026", orderId: "FBZ-12547", tone: "#ede9fe" },
    ],
    addresses: [
      {
        label: "Home",
        line: "Flat 12, Gulberg III",
        city: "Lahore",
        postalCode: "54660",
        province: "Punjab",
        country: PAKISTAN,
      },
    ],
    activity: [
      { title: "Order placed", detail: "#FBZ-12547", date: "14 Aug 2026" },
      { title: "Coupon used", detail: "SAVE20", date: "14 Aug 2026" },
      { title: "Review given", detail: "Lace Elegance Bra", date: "18 May 2026" },
    ],
  },
  {
    id: "CUST-0001243",
    name: "Hira Raza",
    email: "hira.raza@email.com",
    phone: "0333-8882211",
    photo: "https://randomuser.me/api/portraits/women/32.jpg",
    status: "Active",
    joined: "22 Jun 2024",
    address: "House 9, Block C, North Nazimabad",
    city: "Karachi",
    postalCode: "74700",
    province: "Sindh",
    country: PAKISTAN,
    categories: [
      { name: "Bras", count: 2 },
      { name: "Panties", count: 1 },
    ],
    orders: [
      { id: "FBZ-12546", date: "13 Aug 2026", status: "Shipped", total: 3170, payment: "COD", items: "Bra + Brief Pack" },
      { id: "FBZ-12001", date: "30 Mar 2026", status: "Delivered", total: 1890, payment: "JazzCash", items: "Everyday Comfort Bra" },
    ],
    coupons: [],
    reviews: [
      { product: "Everyday Comfort Bra", rating: 4, date: "08 Apr 2026", comment: "Good for daily use.", tone: "#dcfce7" },
    ],
    pendingReviews: [
      { product: "Everyday Comfort Bra", purchasedOn: "13 Aug 2026", orderId: "FBZ-12546", tone: "#dcfce7" },
      { product: "Soft Cotton Brief Pack", purchasedOn: "13 Aug 2026", orderId: "FBZ-12546", tone: "#ede9fe" },
    ],
    addresses: [
      {
        label: "Home",
        line: "House 9, Block C, North Nazimabad",
        city: "Karachi",
        postalCode: "74700",
        province: "Sindh",
        country: PAKISTAN,
      },
    ],
    activity: [
      { title: "Order shipped", detail: "#FBZ-12546 · Leopard Courier", date: "13 Aug 2026" },
      { title: "Review given", detail: "Everyday Comfort Bra", date: "08 Apr 2026" },
    ],
  },
  {
    id: "CUST-0001242",
    name: "Maham Ali",
    email: "maham.ali@email.com",
    phone: "0345-7776644",
    photo: "https://randomuser.me/api/portraits/women/68.jpg",
    status: "Active",
    joined: "11 Nov 2023",
    address: "Street 14, F-10/2",
    city: "Islamabad",
    postalCode: "44000",
    province: "Islamabad Capital Territory",
    country: PAKISTAN,
    categories: [{ name: "Shapewear", count: 2 }],
    orders: [
      { id: "FBZ-12545", date: "13 Aug 2026", status: "Delivered", total: 2200, payment: "EasyPaisa", items: "Seamless Shapewear" },
      { id: "FBZ-11900", date: "08 Jan 2026", status: "Delivered", total: 2150, payment: "Card", items: "Seamless Shapewear" },
    ],
    coupons: [],
    reviews: [
      { product: "Seamless Shapewear", rating: 5, date: "16 Jan 2026", comment: "Holds well all day.", tone: "#fce7f3" },
    ],
    pendingReviews: [
      { product: "Seamless Shapewear", purchasedOn: "13 Aug 2026", orderId: "FBZ-12545", tone: "#fce7f3" },
    ],
    addresses: [
      {
        label: "Home",
        line: "Street 14, F-10/2",
        city: "Islamabad",
        postalCode: "44000",
        province: "Islamabad Capital Territory",
        country: PAKISTAN,
      },
    ],
    activity: [
      { title: "Order delivered", detail: "#FBZ-12545", date: "13 Aug 2026" },
    ],
  },
  {
    id: "CUST-0001241",
    name: "Noor Fatima",
    email: "noor.fatima@email.com",
    phone: "0300-4411223",
    photo: "https://randomuser.me/api/portraits/women/17.jpg",
    status: "Inactive",
    joined: "19 Aug 2024",
    address: "House 18, Model Town",
    city: "Lahore",
    postalCode: "54700",
    province: "Punjab",
    country: PAKISTAN,
    categories: [
      { name: "Bras", count: 1 },
      { name: "Panties", count: 1 },
    ],
    orders: [
      { id: "FBZ-12544", date: "13 Aug 2026", status: "New", total: 4070, payment: "COD", items: "Bra + Panty pack" },
    ],
    coupons: [],
    reviews: [],
    pendingReviews: [
      { product: "Lace Elegance Bra", purchasedOn: "13 Aug 2026", orderId: "FBZ-12544", tone: "#fce7f3" },
      { product: "Hipster Panty 3-Pack", purchasedOn: "13 Aug 2026", orderId: "FBZ-12544", tone: "#ffedd5" },
    ],
    addresses: [
      {
        label: "Home",
        line: "House 18, Model Town",
        city: "Lahore",
        postalCode: "54700",
        province: "Punjab",
        country: PAKISTAN,
      },
    ],
    activity: [{ title: "Order placed", detail: "#FBZ-12544", date: "13 Aug 2026" }],
  },
  {
    id: "CUST-0001240",
    name: "Zara Ahmed",
    email: "zara.ahmed@email.com",
    phone: "0312-9090887",
    photo: "https://randomuser.me/api/portraits/women/21.jpg",
    status: "Blocked",
    joined: "07 Jan 2025",
    address: "Shop 4, Saddar",
    city: "Rawalpindi",
    postalCode: "46000",
    province: "Punjab",
    country: PAKISTAN,
    categories: [{ name: "Bras", count: 1 }],
    orders: [
      { id: "FBZ-12543", date: "12 Aug 2026", status: "Cancelled", total: 1990, payment: "Card", items: "Push Up Plunge Bra" },
    ],
    coupons: [],
    reviews: [],
    pendingReviews: [],
    addresses: [
      {
        label: "Shop",
        line: "Shop 4, Saddar",
        city: "Rawalpindi",
        postalCode: "46000",
        province: "Punjab",
        country: PAKISTAN,
      },
    ],
    activity: [
      { title: "Order cancelled", detail: "#FBZ-12543 · wrong size", date: "12 Aug 2026" },
      { title: "Customer blocked", detail: "Too many cancellations", date: "12 Aug 2026" },
    ],
  },
];
