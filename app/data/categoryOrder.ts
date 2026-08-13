export type OrderCategory = {
  id: string;
  name: string;
  count: number;
  status: "Active" | "Inactive";
  tone: string;
  children?: OrderCategory[];
};

export const orderCategories: OrderCategory[] = [
  {
    id: "bras",
    name: "Bras",
    count: 12,
    status: "Active",
    tone: "#fce7f3",
    children: [
      {
        id: "bras-push-up",
        name: "Push Up",
        count: 4,
        status: "Active",
        tone: "#fce7f3",
      },
      {
        id: "bras-wireless",
        name: "Wireless",
        count: 3,
        status: "Active",
        tone: "#fce7f3",
      },
    ],
  },
  {
    id: "panties",
    name: "Panties",
    count: 10,
    status: "Active",
    tone: "#ede9fe",
    children: [
      {
        id: "panties-bikini",
        name: "Bikini",
        count: 3,
        status: "Active",
        tone: "#ede9fe",
      },
      {
        id: "panties-briefs",
        name: "Briefs",
        count: 2,
        status: "Active",
        tone: "#ede9fe",
      },
      {
        id: "panties-hipsters",
        name: "Hipsters",
        count: 3,
        status: "Active",
        tone: "#ede9fe",
      },
      {
        id: "panties-thongs",
        name: "Thongs",
        count: 2,
        status: "Active",
        tone: "#ede9fe",
      },
    ],
  },
  {
    id: "sets",
    name: "Lingerie Sets",
    count: 8,
    status: "Active",
    tone: "#ffedd5",
  },
  {
    id: "shapewear",
    name: "Shapewear",
    count: 6,
    status: "Active",
    tone: "#dcfce7",
  },
  {
    id: "sleepwear",
    name: "Sleepwear",
    count: 5,
    status: "Active",
    tone: "#e0f2fe",
  },
  {
    id: "sports",
    name: "Sports Bras",
    count: 4,
    status: "Active",
    tone: "#fce7f3",
  },
];
