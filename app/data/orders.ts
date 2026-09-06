export const TRACK_STEPS = [
  "New",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
] as const;

export type OrderStatus =
  | (typeof TRACK_STEPS)[number]
  | "Cancelled"
  | "Refunded";

export type PaymentMethod = "COD" | "Bank Transfer" | "JazzCash" | "EasyPaisa" | "Card";

export type OrderItem = {
  id: string;
  name: string;
  size: string;
  color: string;
  sku: string;
  price: number;
  qty: number;
  tone: string;
  image?: string;
  dropshipUrl?: string;
};

export type Order = {
  id: string;
  rowId?: string;
  customer: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  date: string;
  time: string;
  createdAt?: string;
  payment: PaymentMethod;
  paymentStatus?: string;
  paymentVerified?: boolean;
  screenshotUrl?: string;
  payerName?: string;
  transactionId?: string;
  verifyBy?: string;
  verifiedAt?: string;
  status: OrderStatus;
  items: OrderItem[];
  shipping: number;
  discount: number;
  note?: string;
  trackingNumber?: string;
  courier?: string;
  profit?: number;
};

export const COURIERS = [
  "Leopard Courier",
  "TCS",
  "Call Courier",
  "M&P",
  "PostEx",
] as const;

export const STATUS_TABS = [
  "All",
  "New",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
  "Refunded",
] as const;

export type StatusTab = (typeof STATUS_TABS)[number];

export function itemsCount(order: Order) {
  return order.items.reduce((sum, item) => sum + item.qty, 0);
}

export function orderSubtotal(order: Order) {
  return order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function orderTotal(order: Order) {
  return orderSubtotal(order) + order.shipping - order.discount;
}

export const adminOrders: Order[] = [
  {
    id: "FBZ-12548",
    customer: "Ayesha Khan",
    phone: "+92 300 1234567",
    email: "ayesha.khan@email.com",
    address: "House 42, Street 8, DHA Phase 5",
    city: "Lahore",
    date: "14 Aug 2026",
    time: "10:24 AM",
    payment: "COD",
    status: "New",
    shipping: 250,
    discount: 0,
    note: "Please deliver in evening",
    items: [
      {
        id: "i1",
        name: "Lace Push Up Bra",
        size: "34B",
        color: "Pink",
        sku: "FB-BRA-1001",
        price: 1850,
        qty: 1,
        tone: "#fce7f3",
      },
      {
        id: "i2",
        name: "Cotton T-Shirt Bra",
        size: "36C",
        color: "Nude",
        sku: "FB-BRA-2044",
        price: 1450,
        qty: 1,
        tone: "#ffedd5",
      },
      {
        id: "i3",
        name: "Seamless Hipster Panty",
        size: "M",
        color: "Black",
        sku: "FB-PNT-3012",
        price: 650,
        qty: 2,
        tone: "#ede9fe",
      },
    ],
  },
  {
    id: "FBZ-12547",
    customer: "Sara Malik",
    phone: "+92 321 5550198",
    email: "sara.malik@email.com",
    address: "Flat 12, Gulberg III",
    city: "Lahore",
    date: "14 Aug 2026",
    time: "09:12 AM",
    payment: "JazzCash",
    status: "Processing",
    shipping: 200,
    discount: 150,
    note: "Gift wrap if possible",
    items: [
      {
        id: "i1",
        name: "Silk Night Set",
        size: "M",
        color: "Wine",
        sku: "FB-SET-4410",
        price: 3240,
        qty: 1,
        tone: "#fce7f3",
      },
    ],
  },
  {
    id: "FBZ-12546",
    customer: "Hira Raza",
    phone: "+92 333 8882211",
    email: "hira.raza@email.com",
    address: "House 9, Block C, North Nazimabad",
    city: "Karachi",
    date: "13 Aug 2026",
    time: "06:40 PM",
    payment: "COD",
    status: "Shipped",
    shipping: 300,
    discount: 0,
    trackingNumber: "LCS-99218473",
    courier: "Leopard Courier",
    items: [
      {
        id: "i1",
        name: "Everyday Comfort Bra",
        size: "32C",
        color: "Beige",
        sku: "FB-BRA-1188",
        price: 1890,
        qty: 1,
        tone: "#dcfce7",
      },
      {
        id: "i2",
        name: "Soft Cotton Brief Pack",
        size: "S",
        color: "White",
        sku: "FB-PNT-2201",
        price: 980,
        qty: 1,
        tone: "#ede9fe",
      },
    ],
  },
  {
    id: "FBZ-12545",
    customer: "Maham Ali",
    phone: "+92 345 7776644",
    email: "maham.ali@email.com",
    address: "Street 14, F-10/2",
    city: "Islamabad",
    date: "13 Aug 2026",
    time: "02:18 PM",
    payment: "EasyPaisa",
    status: "Delivered",
    shipping: 250,
    discount: 200,
    trackingNumber: "TCS-44120918",
    courier: "TCS",
    items: [
      {
        id: "i1",
        name: "Seamless Shapewear",
        size: "L",
        color: "Nude",
        sku: "FB-SHP-5502",
        price: 2150,
        qty: 1,
        tone: "#fce7f3",
      },
    ],
  },
  {
    id: "FBZ-12544",
    customer: "Noor Fatima",
    phone: "+92 300 4411223",
    email: "noor.fatima@email.com",
    address: "House 18, Model Town",
    city: "Lahore",
    date: "13 Aug 2026",
    time: "11:05 AM",
    payment: "COD",
    status: "New",
    shipping: 200,
    discount: 0,
    items: [
      {
        id: "i1",
        name: "Lace Elegance Bra",
        size: "36B",
        color: "Black",
        sku: "FB-BRA-0901",
        price: 2580,
        qty: 1,
        tone: "#fce7f3",
      },
      {
        id: "i2",
        name: "Hipster Panty 3-Pack",
        size: "M",
        color: "Assorted",
        sku: "FB-PNT-3308",
        price: 1290,
        qty: 1,
        tone: "#ffedd5",
      },
    ],
  },
  {
    id: "FBZ-12543",
    customer: "Zara Ahmed",
    phone: "+92 312 9090887",
    email: "zara.ahmed@email.com",
    address: "Shop 4, Saddar",
    city: "Rawalpindi",
    date: "12 Aug 2026",
    time: "08:51 PM",
    payment: "Card",
    status: "Cancelled",
    shipping: 250,
    discount: 0,
    note: "Customer cancelled — wrong size",
    items: [
      {
        id: "i1",
        name: "Push Up Plunge Bra",
        size: "34C",
        color: "Red",
        sku: "FB-BRA-1770",
        price: 1990,
        qty: 1,
        tone: "#fee2e2",
      },
    ],
  },
  {
    id: "FBZ-12542",
    customer: "Fatima Sheikh",
    phone: "+92 334 2200199",
    email: "fatima.sheikh@email.com",
    address: "House 7, Bahria Town Phase 4",
    city: "Karachi",
    date: "12 Aug 2026",
    time: "04:33 PM",
    payment: "JazzCash",
    status: "Out for Delivery",
    shipping: 300,
    discount: 100,
    trackingNumber: "CC-77219004",
    courier: "Call Courier",
    items: [
      {
        id: "i1",
        name: "Cotton T-Shirt Bra",
        size: "38D",
        color: "White",
        sku: "FB-BRA-2048",
        price: 1450,
        qty: 2,
        tone: "#ffedd5",
      },
      {
        id: "i2",
        name: "Seamless Hipster Panty",
        size: "L",
        color: "Nude",
        sku: "FB-PNT-3018",
        price: 650,
        qty: 2,
        tone: "#ede9fe",
      },
    ],
  },
  {
    id: "FBZ-12541",
    customer: "Iqra Hussain",
    phone: "+92 301 6677881",
    email: "iqra.hussain@email.com",
    address: "Street 22, Johar Town",
    city: "Lahore",
    date: "11 Aug 2026",
    time: "01:20 PM",
    payment: "EasyPaisa",
    status: "Refunded",
    shipping: 200,
    discount: 0,
    note: "Returned — stitching issue",
    items: [
      {
        id: "i1",
        name: "Lace Push Up Bra",
        size: "32A",
        color: "Ivory",
        sku: "FB-BRA-1008",
        price: 1850,
        qty: 1,
        tone: "#fce7f3",
      },
    ],
  },
];
