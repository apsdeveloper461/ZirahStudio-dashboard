export type DiscountType = "Percentage" | "Fixed Amount" | "Free Shipping";
export type CouponStatus =
  | "Active"
  | "Scheduled"
  | "Expired"
  | "Inactive"
  | "Used";
export type CouponAppliesTo = "All Products" | "Selected Products";
export type CouponEligibility = "All Customers" | "Selected Customers";

export type CouponCustomer = {
  id?: string;
  name: string;
  email?: string;
  phone?: string;
  photo?: string;
};

export type Coupon = {
  id: string;
  code: string;
  name: string;
  eventName?: string;
  description: string;
  type: DiscountType;
  value: number;
  appliesTo: CouponAppliesTo;
  minOrder?: number | null;
  maxDiscount?: number | null;
  usageLimit: number | null;
  used: number;
  perCustomer: number | null;
  eligibility: CouponEligibility;
  productIds?: string[];
  customerIds?: string[];
  customers: CouponCustomer[];
  status: CouponStatus;
  startDate: string;
  endDate: string;
  active: boolean;
};

export const emptyCouponForm = {
  code: "",
  name: "",
  description: "",
  type: "Percentage" as DiscountType,
  value: 10,
  appliesTo: "All Products" as CouponAppliesTo,
  productIds: [] as string[],
  customerIds: [] as string[],
  minOrder: "",
  maxDiscount: "",
  usageUnlimited: true,
  usageLimit: "100",
  perCustomerUnlimited: true,
  perCustomer: "1",
  eligibility: "All Customers" as CouponEligibility,
  startDate: "",
  endDate: "",
  active: true,
};

export type CouponForm = typeof emptyCouponForm;

export const adminCoupons: Coupon[] = [
  {
    id: "c1",
    code: "WELCOME10",
    name: "Welcome 10% OFF",
    description: "For new customers",
    type: "Percentage",
    value: 10,
    appliesTo: "All Products",
    minOrder: 1500,
    maxDiscount: 500,
    usageLimit: 100,
    used: 23,
    perCustomer: 1,
    eligibility: "All Customers",
    customers: [],
    status: "Active",
    startDate: "24 May 2026",
    endDate: "24 Jun 2026",
    active: true,
  },
  {
    id: "c2",
    code: "SAVE200",
    name: "Save Rs. 200",
    description: "Flat discount on all orders",
    type: "Fixed Amount",
    value: 200,
    appliesTo: "All Products",
    minOrder: 2000,
    usageLimit: 200,
    used: 45,
    perCustomer: 2,
    eligibility: "All Customers",
    customers: [],
    status: "Active",
    startDate: "01 Jun 2026",
    endDate: "31 Aug 2026",
    active: true,
  },
  {
    id: "c3",
    code: "BRA15",
    name: "Bras 15% OFF",
    description: "Discount on all bras",
    type: "Percentage",
    value: 15,
    appliesTo: "All Products",
    maxDiscount: 800,
    usageLimit: 80,
    used: 31,
    perCustomer: 1,
    eligibility: "All Customers",
    customers: [],
    status: "Active",
    startDate: "10 Jul 2026",
    endDate: "10 Sep 2026",
    active: true,
  },
  {
    id: "c4",
    code: "FREESHIP",
    name: "Free Shipping",
    description: "No delivery charge",
    type: "Free Shipping",
    value: 0,
    appliesTo: "All Products",
    minOrder: 2500,
    usageLimit: null,
    used: 64,
    perCustomer: 3,
    eligibility: "All Customers",
    customers: [],
    status: "Active",
    startDate: "01 Jan 2026",
    endDate: "31 Dec 2026",
    active: true,
  },
  {
    id: "c5",
    code: "VIP30",
    name: "VIP 30% OFF",
    description: "Selected customers only",
    type: "Percentage",
    value: 30,
    appliesTo: "All Products",
    maxDiscount: 2000,
    usageLimit: 20,
    used: 8,
    perCustomer: 1,
    eligibility: "Selected Customers",
    customers: [
      { name: "Ayesha Khan", photo: "https://randomuser.me/api/portraits/women/65.jpg" },
      { name: "Sara Malik", photo: "https://randomuser.me/api/portraits/women/44.jpg" },
    ],
    status: "Active",
    startDate: "01 Aug 2026",
    endDate: "30 Aug 2026",
    active: true,
  },
  {
    id: "c6",
    code: "SUMMER25",
    name: "Summer Sale 25%",
    description: "Starts next week",
    type: "Percentage",
    value: 25,
    appliesTo: "All Products",
    usageLimit: 150,
    used: 0,
    perCustomer: 1,
    eligibility: "All Customers",
    customers: [],
    status: "Scheduled",
    startDate: "20 Aug 2026",
    endDate: "20 Sep 2026",
    active: true,
  },
  {
    id: "c7",
    code: "EID500",
    name: "Eid Rs. 500 OFF",
    description: "Eid campaign ended",
    type: "Fixed Amount",
    value: 500,
    appliesTo: "All Products",
    minOrder: 3000,
    usageLimit: 300,
    used: 112,
    perCustomer: 1,
    eligibility: "All Customers",
    customers: [],
    status: "Expired",
    startDate: "01 Apr 2026",
    endDate: "15 Apr 2026",
    active: false,
  },
  {
    id: "c8",
    code: "NEWUSER",
    name: "New User 10%",
    description: "Draft / turned off",
    type: "Percentage",
    value: 10,
    appliesTo: "All Products",
    usageLimit: 50,
    used: 0,
    perCustomer: 1,
    eligibility: "All Customers",
    customers: [],
    status: "Inactive",
    startDate: "01 Aug 2026",
    endDate: "01 Oct 2026",
    active: false,
  },
  {
    id: "c9",
    code: "FLASH100",
    name: "Flash Rs. 100",
    description: "Usage limit reached",
    type: "Fixed Amount",
    value: 100,
    appliesTo: "All Products",
    usageLimit: 100,
    used: 100,
    perCustomer: 1,
    eligibility: "All Customers",
    customers: [],
    status: "Used",
    startDate: "01 Jul 2026",
    endDate: "31 Jul 2026",
    active: false,
  },
  {
    id: "c10",
    code: "PANTIES10",
    name: "Panties 10% OFF",
    description: "On panty category",
    type: "Percentage",
    value: 10,
    appliesTo: "All Products",
    usageLimit: 60,
    used: 19,
    perCustomer: null,
    eligibility: "All Customers",
    customers: [],
    status: "Active",
    startDate: "01 Aug 2026",
    endDate: "30 Sep 2026",
    active: true,
  },
];

export function discountLabel(coupon: Coupon) {
  if (coupon.type === "Free Shipping") return "Free Shipping";
  if (coupon.type === "Percentage") return `${coupon.value}% OFF`;
  return `Rs. ${coupon.value} OFF`;
}

export function generateCouponCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "FBZ";
  for (let i = 0; i < 5; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function couponFromForm(form: CouponForm, id?: string): Coupon {
  const usageLimit = form.usageUnlimited ? null : Number(form.usageLimit) || 0;
  return {
    id: id ?? `c-${Date.now()}`,
    code: form.code.trim().toUpperCase() || generateCouponCode(),
    name: form.name.trim() || "Untitled coupon",
    description: form.description.trim(),
    type: form.type,
    value: form.type === "Free Shipping" ? 0 : Number(form.value) || 0,
    appliesTo: form.appliesTo,
    productIds: form.productIds,
    customerIds: form.customerIds,
    minOrder: form.minOrder ? Number(form.minOrder) : undefined,
    maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : undefined,
    usageLimit,
    used: 0,
    perCustomer: form.perCustomerUnlimited ? null : Number(form.perCustomer) || 1,
    eligibility: form.eligibility,
    customers: [],
    status: form.active ? "Active" : "Inactive",
    startDate: form.startDate || "—",
    endDate: form.endDate || "—",
    active: form.active,
  };
}

export function formFromCoupon(coupon: Coupon): CouponForm {
  return {
    code: coupon.code,
    name: coupon.name,
    description: coupon.description,
    type: coupon.type,
    value: coupon.value,
    appliesTo: coupon.appliesTo,
    productIds: coupon.productIds || [],
    customerIds: coupon.customerIds || [],
    minOrder: coupon.minOrder ? String(coupon.minOrder) : "",
    maxDiscount: coupon.maxDiscount ? String(coupon.maxDiscount) : "",
    usageUnlimited: coupon.usageLimit === null,
    usageLimit: String(coupon.usageLimit ?? 100),
    perCustomerUnlimited: coupon.perCustomer === null,
    perCustomer: String(coupon.perCustomer ?? 1),
    eligibility: coupon.eligibility,
    startDate: coupon.startDate,
    endDate: coupon.endDate,
    active: coupon.active,
  };
}
