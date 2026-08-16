import type { Category, ProductColor, ProductPayload } from "@/app/lib/api";
import { buildXlsx, parseCsv, readXlsxSheet, type SheetRows } from "@/app/lib/xlsx";

export const PRODUCT_COLORS: ProductColor[] = [
  { name: "Black", value: "#111111" },
  { name: "Pink", value: "#ea0066" },
  { name: "Skin", value: "#e8c4a8" },
  { name: "White", value: "#ffffff" },
  { name: "Maroon", value: "#7a1f2b" },
  { name: "Navy Blue", value: "#1e3a5f" },
  { name: "Purple", value: "#7c3aed" },
  { name: "Red", value: "#dc2626" },
  { name: "Grey", value: "#9ca3af" },
];

export const PRODUCT_SHEET_COLUMNS = [
  { key: "name", header: "Product Name", required: true },
  { key: "sku", header: "SKU" },
  { key: "category", header: "Category", required: true },
  { key: "subcategory", header: "Subcategory" },
  { key: "short_description", header: "Short Description" },
  { key: "description", header: "Full Description" },
  { key: "size_bands", header: "Number Sizes" },
  { key: "size_letters", header: "Letter Sizes" },
  { key: "colors", header: "Colors" },
  { key: "price", header: "Regular Price", required: true },
  { key: "sale_price", header: "Sale Price" },
  { key: "cost_price", header: "Cost Price" },
  { key: "stock", header: "Stock Quantity" },
  { key: "low_stock_threshold", header: "Low Stock Threshold" },
  { key: "stock_status", header: "Stock Status" },
  { key: "allow_backorders", header: "Allow Backorders" },
  { key: "is_new", header: "Mark as New" },
  { key: "is_best_seller", header: "Best Seller" },
  { key: "brand", header: "Brand" },
  { key: "material", header: "Material" },
  { key: "gender", header: "Gender" },
  { key: "fabric_care", header: "Care Instructions" },
  { key: "return_policy", header: "Return Policy" },
  { key: "rating", header: "Rating" },
  { key: "review_count", header: "Review Count" },
  { key: "sold_count", header: "Sold Count" },
  { key: "viewing_count", header: "People Viewing" },
  { key: "meta_title", header: "Meta Title" },
  { key: "slug", header: "URL Slug" },
  { key: "meta_description", header: "Meta Description" },
  { key: "meta_keywords", header: "Meta Keywords" },
] as const;

type ColumnKey = (typeof PRODUCT_SHEET_COLUMNS)[number]["key"];

const HEADER_ALIASES: Record<string, ColumnKey> = {
  name: "name",
  "product name": "name",
  sku: "sku",
  category: "category",
  subcategory: "subcategory",
  "sub category": "subcategory",
  "short description": "short_description",
  "full description": "description",
  description: "description",
  "number sizes": "size_bands",
  "size bands": "size_bands",
  "letter sizes": "size_letters",
  "size letters": "size_letters",
  colors: "colors",
  colour: "colors",
  "regular price": "price",
  price: "price",
  "sale price": "sale_price",
  "cost price": "cost_price",
  "stock quantity": "stock",
  stock: "stock",
  "low stock threshold": "low_stock_threshold",
  "stock status": "stock_status",
  "allow backorders": "allow_backorders",
  "mark as new": "is_new",
  "best seller": "is_best_seller",
  brand: "brand",
  material: "material",
  gender: "gender",
  "care instructions": "fabric_care",
  "return policy": "return_policy",
  rating: "rating",
  "review count": "review_count",
  "sold count": "sold_count",
  "people viewing": "viewing_count",
  "people viewing now": "viewing_count",
  "meta title": "meta_title",
  "url slug": "slug",
  slug: "slug",
  "meta description": "meta_description",
  "meta keywords": "meta_keywords",
};

export type ImportRowError = {
  row: number;
  message: string;
};

export type ReadyImport = {
  row: number;
  name: string;
  payload: ProductPayload;
};

function normHeader(value: string) {
  return value.toLowerCase().replace(/\*/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

function splitList(value: string) {
  return value
    .split(/[,;|]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function asBool(value: string, fallback: boolean) {
  const v = value.trim().toLowerCase();
  if (!v) return fallback;
  if (["yes", "true", "1", "y"].includes(v)) return true;
  if (["no", "false", "0", "n"].includes(v)) return false;
  return fallback;
}

function asNumber(value: string, fallback: number | null) {
  const cleaned = value
    .replace(/rs\.?/gi, "")
    .replace(/,/g, "")
    .replace(/[^\d.-]/g, "")
    .trim();
  if (!cleaned) return fallback;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function uniqueSlug(base: string, used: Set<string>) {
  let slug = base || `product-${Date.now()}`;
  let n = 2;
  while (used.has(slug)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  used.add(slug);
  return slug;
}

function mapColors(value: string): ProductColor[] {
  return splitList(value).map((name) => {
    const known = PRODUCT_COLORS.find((color) => color.name.toLowerCase() === name.toLowerCase());
    return known || { name, value: "#cccccc" };
  });
}

function findCategoryId(
  categories: Category[],
  categoryName: string,
  subcategoryName: string,
) {
  const match = (item: Category, name: string) =>
    item.name.trim().toLowerCase() === name.trim().toLowerCase();
  const parents = categories.filter((item) => !item.parent_id);
  const children = categories.filter((item) => item.parent_id);

  if (subcategoryName) {
    const parent = categoryName ? parents.find((item) => match(item, categoryName)) : null;
    if (categoryName && !parent) {
      return { error: `Category "${categoryName}" not found` };
    }
    const subs = children.filter((item) => match(item, subcategoryName));
    const sub = parent ? subs.find((item) => item.parent_id === parent.id) : subs[0];
    if (!sub) {
      return {
        error: parent
          ? `Subcategory "${subcategoryName}" not found in ${parent.name}`
          : `Subcategory "${subcategoryName}" not found`,
      };
    }
    if (!parent && subs.length > 1) {
      return { error: `Subcategory "${subcategoryName}" is in more than one category` };
    }
    return { id: sub.id };
  }

  if (!categoryName) return { error: "Category is required" };
  const found =
    parents.find((item) => match(item, categoryName)) ||
    categories.find((item) => match(item, categoryName));
  if (!found) return { error: `Category "${categoryName}" not found` };
  return { id: found.id };
}

function productRow(data: Partial<Record<ColumnKey, string>>) {
  const row: Record<ColumnKey, string> = {
    name: "",
    sku: "",
    category: "",
    subcategory: "",
    short_description: "",
    description: "",
    size_bands: "",
    size_letters: "",
    colors: "",
    price: "",
    sale_price: "",
    cost_price: "",
    stock: "10",
    low_stock_threshold: "5",
    stock_status: "In Stock",
    allow_backorders: "No",
    is_new: "Yes",
    is_best_seller: "No",
    brand: "FemaleBazaar",
    material: "Cotton",
    gender: "Female",
    fabric_care: "Hand wash | Do not bleach",
    return_policy: "7 Days Easy Return",
    rating: "5",
    review_count: "0",
    sold_count: "0",
    viewing_count: "15",
    meta_title: "",
    slug: "",
    meta_description: "",
    meta_keywords: "",
    ...data,
  };
  return PRODUCT_SHEET_COLUMNS.map((col) => row[col.key]);
}

function dummyRows() {
  return [
    productRow({
      name: "Soft T-Shirt Everyday Bra",
      sku: "TEST-BRA-001",
      category: "Bras",
      subcategory: "T Shirt bra",
      short_description: "Smooth everyday bra that stays hidden under clothes.",
      description: "A soft t-shirt bra made for all-day comfort and a clean neckline.",
      size_bands: "32, 34, 36, 38",
      size_letters: "A, B, C, D",
      colors: "Black, Skin, White",
      price: "2499",
      sale_price: "1999",
      cost_price: "800",
      stock: "24",
      material: "Cotton blend",
      meta_title: "Soft T-Shirt Everyday Bra | FemaleBazaar",
      slug: "test-soft-tshirt-everyday-bra",
      meta_description: "Shop the Soft T-Shirt Everyday Bra at FemaleBazaar.",
      meta_keywords: "tshirt bra, everyday bra",
    }),
    productRow({
      name: "Padded Lift Lace Bra",
      sku: "TEST-BRA-002",
      category: "Bras",
      subcategory: "Padded Bras",
      short_description: "Light padded bra with a gentle lift.",
      description: "Padded cups with a soft lace trim for shape without feeling heavy.",
      size_bands: "32, 34, 36",
      size_letters: "B, C, D",
      colors: "Pink, Black, Maroon",
      price: "2799",
      sale_price: "2299",
      cost_price: "950",
      stock: "18",
      is_best_seller: "Yes",
      material: "Lace",
      meta_title: "Padded Lift Lace Bra | FemaleBazaar",
      slug: "test-padded-lift-lace-bra",
      meta_description: "Shop the Padded Lift Lace Bra at FemaleBazaar.",
      meta_keywords: "padded bra, lace bra",
    }),
    productRow({
      name: "Cotton Comfort Brief Pack",
      sku: "TEST-PTY-001",
      category: "Panties",
      short_description: "Soft cotton briefs for everyday wear.",
      description: "Breathable cotton briefs with a comfortable waistband.",
      size_letters: "S, M, L, XL",
      colors: "Black, Pink, Skin, White",
      price: "1299",
      sale_price: "999",
      cost_price: "350",
      stock: "40",
      material: "Cotton",
      meta_title: "Cotton Comfort Brief Pack | FemaleBazaar",
      slug: "test-cotton-comfort-brief-pack",
      meta_description: "Shop cotton briefs at FemaleBazaar.",
      meta_keywords: "panties, cotton briefs",
    }),
    productRow({
      name: "Matching Lace Lingerie Set",
      sku: "TEST-SET-001",
      category: "Lingerie Sets",
      short_description: "Bra and panty set in matching lace.",
      description: "A pretty matching set for days when you want comfort and a little extra style.",
      size_bands: "34, 36, 38",
      size_letters: "B, C, S, M, L",
      colors: "Pink, Black, Purple",
      price: "3499",
      sale_price: "2999",
      cost_price: "1200",
      stock: "12",
      is_new: "Yes",
      is_best_seller: "Yes",
      material: "Lace",
      meta_title: "Matching Lace Lingerie Set | FemaleBazaar",
      slug: "test-matching-lace-lingerie-set",
      meta_description: "Shop the matching lace lingerie set at FemaleBazaar.",
      meta_keywords: "lingerie set, lace set",
    }),
    productRow({
      name: "Smooth Tummy Shapewear Short",
      sku: "TEST-SHP-001",
      category: "Shapewear",
      short_description: "Light shapewear short for a smooth look.",
      description: "Soft shaping short that sits flat under dresses and everyday clothes.",
      size_letters: "S, M, L, XL",
      colors: "Black, Skin",
      price: "2199",
      cost_price: "700",
      stock: "16",
      low_stock_threshold: "4",
      material: "Nylon blend",
      fabric_care: "Gentle wash | Do not bleach | Dry in shade",
      meta_title: "Smooth Tummy Shapewear Short | FemaleBazaar",
      slug: "test-smooth-tummy-shapewear-short",
      meta_description: "Shop shapewear shorts at FemaleBazaar.",
      meta_keywords: "shapewear, tummy short",
    }),
  ];
}

export function downloadProductTemplate() {
  const headers = PRODUCT_SHEET_COLUMNS.map((col) =>
    "required" in col && col.required ? `${col.header} *` : col.header,
  );
  const blob = buildXlsx([
    {
      name: "Products",
      widths: PRODUCT_SHEET_COLUMNS.map((col) =>
        col.key === "description" || col.key === "short_description" ? 36 : 22,
      ),
      rows: [headers, ...dummyRows()],
    },
    {
      name: "Instructions",
      widths: [28, 72],
      rows: [
        ["FemaleBazaar product import", ""],
        ["", ""],
        ["1", "Fill the Products sheet. One product per row."],
        ["2", "Required fields: Product Name, Category, Regular Price."],
        ["3", "Images are not in this sheet. Add photos later from Edit Product."],
        ["4", "Every uploaded product is saved as Draft (Inactive). Publish from the product page."],
        ["5", "The sheet already has 5 dummy products. Import it as-is to test."],
        ["6", "Category and Subcategory must match names already in the dashboard."],
        ["7", "Number Sizes example: 32, 34, 36"],
        ["8", "Letter Sizes example: A, B, C, XS, S, M, L"],
        ["9", "Colors: Black, Pink, Skin, White, Maroon, Navy Blue, Purple, Red, Grey"],
        ["10", "Yes/No fields: Allow Backorders, Mark as New, Best Seller"],
        ["11", "Care Instructions: separate lines with |"],
        ["12", "Stock Status: In Stock, Low Stock, or Out of Stock"],
        ["13", "Gender: Female or Unisex"],
        ["14", "Return Policy: 7 Days Easy Return, 14 Days Return, or No Return"],
        ["15", "You can also save this file as CSV and upload that."],
      ],
    },
  ]);

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "femalebazaar-product-template.xlsx";
  link.click();
  URL.revokeObjectURL(url);
}

function mapHeaders(row: string[]) {
  return row.map((cell) => HEADER_ALIASES[normHeader(cell)] || null);
}

function isEmptyRow(row: string[]) {
  return row.every((cell) => !String(cell || "").trim());
}

export function rowsToProducts(
  rows: SheetRows,
  categories: Category[],
): { ready: ReadyImport[]; errors: ImportRowError[] } {
  if (!rows.length) return { ready: [], errors: [{ row: 1, message: "The sheet is empty." }] };

  const headerIndex = rows.findIndex((row) => mapHeaders(row).includes("name"));
  if (headerIndex < 0) {
    return { ready: [], errors: [{ row: 1, message: "Could not find a Product Name column." }] };
  }

  const keys = mapHeaders(rows[headerIndex]);
  const usedSlugs = new Set<string>();
  const ready: ReadyImport[] = [];
  const errors: ImportRowError[] = [];

  rows.slice(headerIndex + 1).forEach((raw, offset) => {
    const rowNumber = headerIndex + offset + 2;
    if (isEmptyRow(raw)) return;

    const data: Partial<Record<ColumnKey, string>> = {};
    keys.forEach((key, i) => {
      if (key) data[key] = String(raw[i] || "").trim();
    });

    const name = data.name || "";
    if (!name) return;

    const price = asNumber(data.price || "", null);
    if (price === null) {
      errors.push({ row: rowNumber, message: `"${name}": Regular Price is required` });
      return;
    }

    const category = findCategoryId(categories, data.category || "", data.subcategory || "");
    if ("error" in category) {
      errors.push({ row: rowNumber, message: `"${name}": ${category.error}` });
      return;
    }

    const bands = splitList(data.size_bands || "").map((item) => item.toUpperCase());
    const letters = splitList(data.size_letters || "").map((item) => item.toUpperCase());
    const slug = uniqueSlug(slugify(data.slug || name), usedSlugs);

    ready.push({
      row: rowNumber,
      name,
      payload: {
        name,
        slug,
        sku: data.sku || null,
        short_description: data.short_description || "",
        description: data.description || "",
        category_id: category.id,
        image_url: null,
        images: [],
        price,
        sale_price: asNumber(data.sale_price || "", null),
        cost_price: asNumber(data.cost_price || "", null),
        stock: asNumber(data.stock || "", 0) || 0,
        stock_status: data.stock_status || "In Stock",
        low_stock_threshold: asNumber(data.low_stock_threshold || "", 10) || 10,
        allow_backorders: asBool(data.allow_backorders || "", false),
        status: "Inactive",
        sizes: { bands, letters },
        size_bands: bands,
        size_letters: letters,
        colors: mapColors(data.colors || ""),
        fabric_care: splitList(data.fabric_care || ""),
        brand: data.brand || "FemaleBazaar",
        material: data.material || "",
        gender: data.gender || "Female",
        return_policy: data.return_policy || "7 Days Easy Return",
        is_new: asBool(data.is_new || "", true),
        is_best_seller: asBool(data.is_best_seller || "", false),
        rating: asNumber(data.rating || "", 5) || 5,
        review_count: asNumber(data.review_count || "", 0) || 0,
        sold_count: asNumber(data.sold_count || "", 0) || 0,
        viewing_count: asNumber(data.viewing_count || "", 15) || 15,
        meta_title: data.meta_title || "",
        meta_description: data.meta_description || "",
        meta_keywords: data.meta_keywords || "",
      },
    });
  });

  return { ready, errors };
}

export async function parseProductFile(file: File): Promise<SheetRows> {
  const name = file.name.toLowerCase();
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const isZip = bytes[0] === 0x50 && bytes[1] === 0x4b;

  if (name.endsWith(".xls") && !isZip) {
    throw new Error("Please save the sheet as .xlsx or .csv and upload again.");
  }

  if (isZip || name.endsWith(".xlsx")) {
    return readXlsxSheet(buffer, "Products");
  }

  return parseCsv(new TextDecoder().decode(buffer));
}
