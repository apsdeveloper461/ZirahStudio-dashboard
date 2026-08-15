export type SaleStatus = "Active" | "Scheduled" | "Expired";
export type SaleDiscountType = "Percentage" | "Fixed Amount" | "Tiered";

export type Sale = {
  id: string;
  name: string;
  description: string;
  type: SaleDiscountType;
  valueLabel: string;
  value: number;
  appliesTo: string;
  status: SaleStatus;
  startDate: string;
  endDate: string;
  noExpiry: boolean;
  used: number;
  usageLimit: number | null;
  minOrder?: number;
  orders: number;
  revenue: number;
  discountGiven: number;
  tone: string;
  code?: string;
  source?: "coupon" | "product" | "bank";
  startRaw?: string;
  endRaw?: string;
};

export const emptySaleForm = {
  name: "",
  description: "",
  type: "Percentage" as SaleDiscountType,
  value: 20,
  appliesTo: "All Products",
  minOrder: "",
  startDate: "",
  endDate: "",
  noExpiry: false,
  status: "Active" as SaleStatus,
};

export type SaleForm = typeof emptySaleForm;

export const adminSales: Sale[] = [
  {
    id: "s1",
    name: "Summer Sale 2026",
    description: "20% OFF sitewide",
    type: "Percentage",
    valueLabel: "20% OFF Sitewide",
    value: 20,
    appliesTo: "All Products",
    status: "Active",
    startDate: "01 Aug 2026",
    endDate: "31 Aug 2026",
    noExpiry: false,
    used: 245,
    usageLimit: null,
    orders: 186,
    revenue: 412000,
    discountGiven: 82400,
    tone: "#fce7f3",
  },
  {
    id: "s2",
    name: "Bras Festival",
    description: "15% on all bras",
    type: "Percentage",
    valueLabel: "15% OFF Bras",
    value: 15,
    appliesTo: "Bras",
    status: "Active",
    startDate: "10 Aug 2026",
    endDate: "10 Sep 2026",
    noExpiry: false,
    used: 88,
    usageLimit: 200,
    minOrder: 1500,
    orders: 72,
    revenue: 156000,
    discountGiven: 23400,
    tone: "#ffedd5",
  },
  {
    id: "s3",
    name: "Flat Rs. 300",
    description: "Fixed amount off",
    type: "Fixed Amount",
    valueLabel: "Rs. 300 OFF",
    value: 300,
    appliesTo: "All Products",
    status: "Active",
    startDate: "01 Jul 2026",
    endDate: "30 Sep 2026",
    noExpiry: false,
    used: 61,
    usageLimit: 150,
    minOrder: 2500,
    orders: 54,
    revenue: 98000,
    discountGiven: 16200,
    tone: "#ede9fe",
  },
  {
    id: "s4",
    name: "Panty Bundle Deal",
    description: "Buy more, save more",
    type: "Tiered",
    valueLabel: "Tiered: 10% / 15% / 20%",
    value: 20,
    appliesTo: "Panties",
    status: "Active",
    startDate: "05 Aug 2026",
    endDate: "05 Oct 2026",
    noExpiry: false,
    used: 40,
    usageLimit: 80,
    orders: 33,
    revenue: 42000,
    discountGiven: 6800,
    tone: "#dcfce7",
  },
  {
    id: "s5",
    name: "Independence Day",
    description: "Starts 14 Aug night",
    type: "Percentage",
    valueLabel: "25% OFF",
    value: 25,
    appliesTo: "All Products",
    status: "Scheduled",
    startDate: "14 Aug 2026",
    endDate: "16 Aug 2026",
    noExpiry: false,
    used: 0,
    usageLimit: 300,
    orders: 0,
    revenue: 0,
    discountGiven: 0,
    tone: "#e0f2fe",
  },
  {
    id: "s6",
    name: "VIP Night Sale",
    description: "Selected hours only",
    type: "Fixed Amount",
    valueLabel: "Rs. 500 OFF",
    value: 500,
    appliesTo: "Lingerie Sets",
    status: "Scheduled",
    startDate: "20 Aug 2026",
    endDate: "21 Aug 2026",
    noExpiry: false,
    used: 0,
    usageLimit: 50,
    minOrder: 4000,
    orders: 0,
    revenue: 0,
    discountGiven: 0,
    tone: "#fce7f3",
  },
  {
    id: "s7",
    name: "Eid Mega Sale",
    description: "Campaign ended",
    type: "Percentage",
    valueLabel: "30% OFF",
    value: 30,
    appliesTo: "All Products",
    status: "Expired",
    startDate: "01 Apr 2026",
    endDate: "15 Apr 2026",
    noExpiry: false,
    used: 312,
    usageLimit: null,
    orders: 240,
    revenue: 510000,
    discountGiven: 98000,
    tone: "#fee2e2",
  },
  {
    id: "s8",
    name: "Winter Clearance",
    description: "Old season stock",
    type: "Fixed Amount",
    valueLabel: "Rs. 200 OFF",
    value: 200,
    appliesTo: "Shapewear",
    status: "Expired",
    startDate: "01 Jan 2026",
    endDate: "31 Jan 2026",
    noExpiry: false,
    used: 54,
    usageLimit: 100,
    orders: 41,
    revenue: 72000,
    discountGiven: 10800,
    tone: "#ffedd5",
  },
];

export function saleFromForm(form: SaleForm, id?: string): Sale {
  const valueLabel =
    form.type === "Percentage"
      ? `${form.value}% OFF`
      : form.type === "Fixed Amount"
        ? `Rs. ${form.value} OFF`
        : `Tiered up to ${form.value}%`;
  return {
    id: id ?? `s-${Date.now()}`,
    name: form.name.trim() || "Untitled sale",
    description: form.description.trim(),
    type: form.type,
    valueLabel,
    value: Number(form.value) || 0,
    appliesTo: form.appliesTo,
    status: form.status,
    startDate: form.startDate || "—",
    endDate: form.noExpiry ? "No expiry" : form.endDate || "—",
    noExpiry: form.noExpiry,
    used: 0,
    usageLimit: null,
    minOrder: form.minOrder ? Number(form.minOrder) : undefined,
    orders: 0,
    revenue: 0,
    discountGiven: 0,
    tone: "#fce7f3",
  };
}

export function formFromSale(sale: Sale): SaleForm {
  return {
    name: sale.name,
    description: sale.description,
    type: sale.type,
    value: sale.value,
    appliesTo: sale.appliesTo,
    minOrder: sale.minOrder ? String(sale.minOrder) : "",
    startDate: sale.startRaw || "",
    endDate: sale.noExpiry ? "" : sale.endRaw || "",
    noExpiry: sale.noExpiry,
    status: sale.status,
  };
}
