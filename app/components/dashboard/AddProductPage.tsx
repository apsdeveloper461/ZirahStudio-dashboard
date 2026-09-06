"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  createProduct,
  fetchCategories,
  fetchProduct,
  updateProduct,
  uploadImage,
  type Category,
} from "@/app/lib/api";

const numberSizePresets = ["32", "34", "36", "38", "40", "42"];
const letterSizePresets = ["A", "B", "C", "D", "XS", "S", "M", "L", "XL"];

const colors = [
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

function FieldLabel({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="mb-1.5 block text-xs font-semibold text-fb-ink">
      {children}
      {required ? <span className="text-fb-pink"> *</span> : null}
    </label>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-left"
    >
      <span
        className={`relative h-6 w-11 rounded-full transition ${
          checked ? "bg-fb-pink" : "bg-fb-line"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </span>
      <span className="text-sm text-fb-charcoal">{label}</span>
    </button>
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AddProductPage({ productId }: { productId?: string }) {
  const router = useRouter();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const editing = Boolean(productId);

  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [dropshipUrl, setDropshipUrl] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [fullDesc, setFullDesc] = useState("");
  const [selectedParentIds, setSelectedParentIds] = useState<string[]>([]);
  const [selectedSubIds, setSelectedSubIds] = useState<string[]>([]);
  const [productIdea, setProductIdea] = useState("");
  const [selectedBands, setSelectedBands] = useState<string[]>([]);
  const [selectedLetters, setSelectedLetters] = useState<string[]>([]);
  const [customBand, setCustomBand] = useState("");
  const [customLetter, setCustomLetter] = useState("");
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [regularPrice, setRegularPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [bundleOn, setBundleOn] = useState(false);
  const [packQty, setPackQty] = useState("5");
  const [packDisplay, setPackDisplay] = useState<"unit" | "pack">("unit");
  const [costPrice, setCostPrice] = useState("");
  const [stock, setStock] = useState("0");
  const [lowStock, setLowStock] = useState("10");
  const [stockStatus, setStockStatus] = useState("In Stock");
  const [allowBackorders, setAllowBackorders] = useState(false);
  const [brand, setBrand] = useState("FemaleBazaar");
  const [material, setMaterial] = useState("");
  const [gender, setGender] = useState("Female");
  const [care, setCare] = useState("");
  const [returnPolicy, setReturnPolicy] = useState("7 Days Easy Return");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [slug, setSlug] = useState("");
  const [slugLocked, setSlugLocked] = useState(false);
  const [keywords, setKeywords] = useState("");
  const [isNew, setIsNew] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [rating, setRating] = useState("5");
  const [reviewCount, setReviewCount] = useState("0");
  const [soldCount, setSoldCount] = useState("0");
  const [viewingCount, setViewingCount] = useState("15");
  const [fakeReviews, setFakeReviews] = useState<
    { name: string; rating: number; comment: string; images?: string[] }[]
  >([]);
  const [newReviewName, setNewReviewName] = useState("");
  const [newReviewRating, setNewReviewRating] = useState("5");
  const [newReviewComment, setNewReviewComment] = useState("");
  const [newReviewFiles, setNewReviewFiles] = useState<File[]>([]);
  const [addingReview, setAddingReview] = useState(false);
  const [loadedCategoryIds, setLoadedCategoryIds] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [existingVideos, setExistingVideos] = useState<string[]>([]);
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [aiFilling, setAiFilling] = useState(false);
  const [aiCareFilling, setAiCareFilling] = useState(false);
  const [aiReviewFilling, setAiReviewFilling] = useState(false);
  const [aiSocialFilling, setAiSocialFilling] = useState(false);
  const [socialCopied, setSocialCopied] = useState(false);
  const [adsCopied, setAdsCopied] = useState(false);
  const [socialContent, setSocialContent] = useState("");
  const [adsContent, setAdsContent] = useState("");
  const [aiNote, setAiNote] = useState("");
  const [loading, setLoading] = useState(editing);
  const [error, setError] = useState("");

  const parents = useMemo(
    () => categories.filter((item) => !item.parent_id),
    [categories],
  );
  const parentName = parents
    .filter((item) => selectedParentIds.includes(item.id))
    .map((item) => item.name)
    .join(", ");
  const subName = categories
    .filter((item) => selectedSubIds.includes(item.id))
    .map((item) => item.name)
    .join(", ");
  const canFillWithAi = Boolean(name.trim() && selectedParentIds.length);
  const activeColors = useMemo(
    () => colors.filter((c) => selectedColors.includes(c.name)),
    [selectedColors],
  );
  const imagePreviews = useMemo(
    () => [
      ...existingImages,
      ...imageFiles.map((file) => URL.createObjectURL(file)),
    ],
    [existingImages, imageFiles],
  );
  const videoPreviews = useMemo(
    () => [
      ...existingVideos,
      ...videoFiles.map((file) => URL.createObjectURL(file)),
    ],
    [existingVideos, videoFiles],
  );
  const reviewCountNum = Math.floor(Number(reviewCount) || 0);
  const canGenerateReviews = reviewCountNum > 0;
  const packQtyNum = Math.floor(Number(packQty) || 0);
  const packTotalNum = Number(salePrice || 0);
  const packUnitNum =
    bundleOn && packQtyNum >= 2 && packTotalNum > 0
      ? Math.round(packTotalNum / packQtyNum)
      : 0;

  useEffect(() => {
    return () => {
      imagePreviews.forEach((url) => {
        if (url.startsWith("blob:")) URL.revokeObjectURL(url);
      });
    };
  }, [imagePreviews]);

  useEffect(() => {
    return () => {
      videoPreviews.forEach((url) => {
        if (url.startsWith("blob:")) URL.revokeObjectURL(url);
      });
    };
  }, [videoPreviews]);

  useEffect(() => {
    fetchCategories("all")
      .then(({ items }) => setCategories(items))
      .catch(() => setError("Could not load categories"));
  }, []);

  useEffect(() => {
    if (!loadedCategoryIds.length || !categories.length) return;
    const parentIds: string[] = [];
    const subIds: string[] = [];
    for (const id of loadedCategoryIds) {
      const row = categories.find((item) => item.id === id);
      if (!row) continue;
      if (row.parent_id) {
        if (!subIds.includes(row.id)) subIds.push(row.id);
        if (!parentIds.includes(row.parent_id)) parentIds.push(row.parent_id);
      } else if (!parentIds.includes(row.id)) {
        parentIds.push(row.id);
      }
    }
    setSelectedParentIds(parentIds);
    setSelectedSubIds(subIds);
  }, [loadedCategoryIds, categories]);

  useEffect(() => {
    if (!productId) return;
    let cancelled = false;
    fetchProduct(productId)
      .then(({ item }) => {
        if (cancelled) return;
        setName(item.name);
        setSku(item.sku || "");
        setDropshipUrl(item.dropship_url || "");
        setShortDesc(item.short_description);
        setFullDesc(item.description);
        setSelectedBands(item.size_bands?.length ? item.size_bands : item.sizes.filter((s) => /^\d+$/.test(s)));
        setSelectedLetters(
          item.size_letters?.length
            ? item.size_letters
            : item.sizes.filter((s) => !/^\d+$/.test(s)),
        );
        setSelectedColors(item.colors.map((color) => color.name));
        setRegularPrice(item.price ? String(item.price) : "");
        setSalePrice(item.sale_price ? String(item.sale_price) : "");
        setBundleOn(Boolean(item.pack_qty && item.pack_qty >= 2));
        setPackQty(item.pack_qty && item.pack_qty >= 2 ? String(item.pack_qty) : "5");
        setPackDisplay(item.pack_display === "pack" ? "pack" : "unit");
        setCostPrice(item.cost_price ? String(item.cost_price) : "");
        setStock(String(item.stock ?? 0));
        setLowStock(String(item.low_stock_threshold ?? 10));
        setStockStatus(item.stock_status || "In Stock");
        setAllowBackorders(item.allow_backorders);
        setBrand(item.brand || "FemaleBazaar");
        setMaterial(item.material);
        setGender(item.gender || "Female");
        setCare(item.fabric_care.join("\n"));
        setReturnPolicy(item.return_policy || "7 Days Easy Return");
        setMetaTitle(item.meta_title);
        setMetaDesc(item.meta_description);
        setSlug(item.slug);
        setSlugLocked(true);
        setKeywords(item.meta_keywords);
        setIsNew(item.is_new);
        setIsBestSeller(item.is_best_seller);
        setRating(String(item.rating ?? 5));
        setReviewCount(String(item.review_count ?? 0));
        setSoldCount(String(item.sold_count ?? 0));
        setViewingCount(String(item.viewing_count ?? 15));
        setFakeReviews(item.fake_reviews || []);
        setSocialContent(item.social_content || "");
        setAdsContent(item.ads_content || "");
        setExistingImages(
          item.images.length ? item.images : item.image_url ? [item.image_url] : [],
        );
        setExistingVideos(
          item.videos?.length ? item.videos : item.video_url ? [item.video_url] : [],
        );
        setLoadedCategoryIds(
          item.category_ids?.length
            ? item.category_ids
            : item.category_id
              ? [item.category_id]
              : [],
        );
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load product");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  function toggleValue(list: string[], value: string, setter: (next: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  function addCustom(value: string, list: string[], setter: (next: string[]) => void, clear: (v: string) => void) {
    const next = value.trim().toUpperCase();
    if (!next) return;
    if (!list.includes(next)) setter([...list, next]);
    clear("");
  }

  function toggleColor(color: string) {
    setSelectedColors((list) =>
      list.includes(color) ? list.filter((c) => c !== color) : [...list, color],
    );
  }

  async function fillWithAi() {
    if (!canFillWithAi) {
      setError("Select product name and at least one category first");
      return;
    }
    try {
      setAiFilling(true);
      setError("");
      setAiNote("");
      const res = await fetch("/api/ai/product-fill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category: parentName,
          subcategory: subName,
          idea: productIdea.trim(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        sku?: string;
        shortDescription?: string;
        description?: string;
        slug?: string;
        material?: string;
        gender?: string;
        care?: string;
        returnPolicy?: string;
        sizeBands?: string[];
        sizeLetters?: string[];
        colors?: string[];
        metaTitle?: string;
        metaDescription?: string;
        metaKeywords?: string;
      };
      if (!res.ok) {
        throw new Error(body.error || "Could not fill fields with AI");
      }
      if (body.sku) setSku(body.sku);
      if (body.shortDescription) setShortDesc(body.shortDescription);
      if (body.description) setFullDesc(body.description);
      if (body.slug) {
        setSlug(body.slug);
        setSlugLocked(true);
      }
      if (body.material) setMaterial(body.material);
      if (body.gender) setGender(body.gender);
      if (body.care) setCare(body.care);
      if (body.returnPolicy) setReturnPolicy(body.returnPolicy);
      setSelectedBands(Array.isArray(body.sizeBands) ? body.sizeBands : []);
      setSelectedLetters(Array.isArray(body.sizeLetters) ? body.sizeLetters : []);
      setSelectedColors(Array.isArray(body.colors) ? body.colors : []);
      if (body.metaTitle) setMetaTitle(body.metaTitle);
      if (body.metaDescription) setMetaDesc(body.metaDescription);
      if (body.metaKeywords) setKeywords(body.metaKeywords);
      setAiNote("AI filled the SEO content. Review it before saving.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not fill fields with AI");
    } finally {
      setAiFilling(false);
    }
  }

  async function fillCareWithAi() {
    if (!canFillWithAi) {
      setError("Select product name and at least one category first");
      return;
    }
    try {
      setAiCareFilling(true);
      setError("");
      const res = await fetch("/api/ai/product-care", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category: parentName,
          subcategory: subName,
          idea: productIdea.trim(),
          material: material.trim(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        care?: string;
      };
      if (!res.ok) {
        throw new Error(body.error || "Could not generate care instructions");
      }
      if (body.care) setCare(body.care);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate care instructions",
      );
    } finally {
      setAiCareFilling(false);
    }
  }

  async function generateReviews() {
    if (!canGenerateReviews) return;
    if (!canFillWithAi) {
      setError("Select product name and at least one category first");
      return;
    }
    try {
      setAiReviewFilling(true);
      setError("");
      const res = await fetch("/api/ai/product-reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category: parentName,
          subcategory: subName,
          idea: productIdea.trim(),
          material: material.trim(),
          colors: selectedColors,
          sizes: [...selectedBands, ...selectedLetters],
          count: reviewCountNum,
          rating: Number(rating || 5),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        reviews?: { name: string; rating: number; comment: string }[];
      };
      if (!res.ok) {
        throw new Error(body.error || "Could not generate reviews");
      }
      if (body.reviews?.length) {
        setFakeReviews(body.reviews.map((review) => ({ ...review, images: [] })));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate reviews");
    } finally {
      setAiReviewFilling(false);
    }
  }

  async function generateSocialContent() {
    if (!canFillWithAi) {
      setError("Select product name and at least one category first");
      return;
    }
    try {
      setAiSocialFilling(true);
      setError("");
      const res = await fetch("/api/ai/product-social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          slug,
          category: parentName,
          subcategory: subName,
          idea: productIdea.trim(),
          material: material.trim(),
          price: regularPrice,
          salePrice: salePrice,
          images: existingImages,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        content?: string;
        adsContent?: string;
      };
      if (!res.ok) {
        throw new Error(body.error || "Could not generate social content");
      }
      if (body.content) setSocialContent(body.content);
      if (body.adsContent) setAdsContent(body.adsContent);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate social content",
      );
    } finally {
      setAiSocialFilling(false);
    }
  }

  async function copyText(
    text: string,
    setCopied: (value: boolean) => void,
  ) {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Could not copy. Select the text and copy it yourself.");
    }
  }

  function pickImages(files: FileList | null) {
    if (!files?.length) return;
    const next = Array.from(files).filter((file) => file.type.startsWith("image/"));
    if (!next.length) {
      window.alert("Please choose image files.");
      return;
    }
    setImageFiles((list) => [...list, ...next]);
  }

  function pickVideos(files: FileList | null) {
    if (!files?.length) return;
    const next = Array.from(files).filter((file) => file.type.startsWith("video/"));
    if (!next.length) {
      window.alert("Please choose video files.");
      return;
    }
    const tooBig = next.find((file) => file.size > 25 * 1024 * 1024);
    if (tooBig) {
      window.alert("Each video must be 25MB or smaller.");
      return;
    }
    setVideoFiles((list) => [...list, ...next]);
  }

  function addVideoUrl() {
    const url = videoUrlInput.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      window.alert("Paste a full video URL starting with http or https.");
      return;
    }
    if (!existingVideos.includes(url)) setExistingVideos((list) => [...list, url]);
    setVideoUrlInput("");
  }

  async function save(nextStatus: string) {
    try {
      setSaving(true);
      setError("");
      if (!name.trim()) {
        setError("Product name is required");
        return;
      }
      if (!selectedParentIds.length) {
        setError("Pick at least one category");
        return;
      }
      if (!regularPrice) {
        setError("Regular price is required");
        return;
      }
      if (bundleOn) {
        if (Math.floor(Number(packQty) || 0) < 2) {
          setError("Pack sale needs at least 2 items");
          return;
        }
        if (!salePrice) {
          setError("Add the pack amount, like 5000 for 5 items");
          return;
        }
      }

      const uploaded: string[] = [];
      for (const file of imageFiles) {
        uploaded.push(await uploadImage(file, "products"));
      }
      const images = [...existingImages, ...uploaded];

      const uploadedVideos: string[] = [];
      for (const file of videoFiles) {
        uploadedVideos.push(await uploadImage(file, "product-videos"));
      }
      const videos = [...existingVideos, ...uploadedVideos];

      const payload = {
        name: name.trim(),
        slug,
        sku: sku.trim() || null,
        dropship_url: dropshipUrl.trim() || null,
        short_description: shortDesc,
        description: fullDesc,
        category_id: selectedSubIds[0] || selectedParentIds[0],
        category_ids: [...new Set([...selectedParentIds, ...selectedSubIds])],
        image_url: images[0] || null,
        images,
        videos,
        video_url: videos[0] || null,
        price: Number(regularPrice),
        sale_price: salePrice ? Number(salePrice) : null,
        pack_qty: bundleOn ? Math.floor(Number(packQty) || 0) : null,
        pack_display: bundleOn ? packDisplay : null,
        cost_price: costPrice ? Number(costPrice) : null,
        stock: Number(stock || 0),
        stock_status: stockStatus,
        low_stock_threshold: Number(lowStock || 10),
        allow_backorders: allowBackorders,
        status: nextStatus,
        sizes: { bands: selectedBands, letters: selectedLetters },
        size_bands: selectedBands,
        size_letters: selectedLetters,
        colors: activeColors,
        fabric_care: care.split("\n").map((line) => line.trim()).filter(Boolean),
        brand,
        material,
        gender,
        return_policy: returnPolicy,
        is_new: isNew,
        is_best_seller: isBestSeller,
        rating: Number(rating || 5),
        review_count: Number(reviewCount || 0),
        sold_count: Number(soldCount || 0),
        viewing_count: Number(viewingCount || 0),
        fake_reviews: fakeReviews,
        social_content: socialContent.trim() || null,
        ads_content: adsContent.trim() || null,
        meta_title: metaTitle,
        meta_description: metaDesc,
        meta_keywords: keywords,
      };

      if (productId) await updateProduct(productId, payload);
      else await createProduct(payload);
      router.push("/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save product");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="px-4 py-8 text-sm text-fb-mute sm:px-6">
        Loading product...
      </main>
    );
  }

  return (
    <main className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-fb-ink sm:text-3xl">
            {editing ? "Edit Product" : "Add New Product"}
          </h1>
          <p className="mt-1 text-sm text-fb-mute">
            <Link href="/" className="hover:text-fb-pink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <Link href="/products" className="hover:text-fb-pink">
              Products
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">
              {editing ? "Edit Product" : "Add New Product"}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/products"
            className="inline-flex h-10 items-center rounded-xl border border-fb-line bg-white px-3 text-xs font-semibold text-fb-charcoal"
          >
            ← Back to Products
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={() => save("Inactive")}
            className="inline-flex h-10 items-center rounded-xl border border-fb-line bg-white px-3 text-xs font-semibold text-fb-charcoal disabled:opacity-60"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => save("Active")}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-xl bg-fb-pink px-4 text-xs font-bold tracking-wide text-white uppercase transition hover:bg-fb-pink-deep disabled:opacity-60 sm:flex-none"
          >
            {saving ? "Saving..." : editing ? "Update Product" : "Publish Product"}
          </button>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <section className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
            Product Information
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <FieldLabel required>Product Name</FieldLabel>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slugLocked) setSlug(slugify(e.target.value));
                }}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <FieldLabel>SKU (Stock Keeping Unit)</FieldLabel>
              <input
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel>Dropshipping website product link</FieldLabel>
              <input
                value={dropshipUrl}
                onChange={(e) => setDropshipUrl(e.target.value)}
                placeholder="https://supplier-site.com/product/..."
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
              <p className="mt-1 text-[11px] text-fb-mute">
                Only admin can see this. Shoppers never see it. When an order
                comes, you can open or copy this link.
              </p>
            </div>
            <div className="sm:col-span-2">
              <FieldLabel required>Categories & subcategories</FieldLabel>
              <div className="mt-1 max-h-64 space-y-3 overflow-y-auto rounded-xl border border-fb-line p-3">
                {parents.map((parent) => {
                  const childSubs = categories.filter(
                    (item) => item.parent_id === parent.id,
                  );
                  const parentOn = selectedParentIds.includes(parent.id);
                  return (
                    <div key={parent.id}>
                      <label className="flex items-center gap-2 text-sm font-semibold text-fb-ink">
                        <input
                          type="checkbox"
                          checked={parentOn}
                          onChange={() => {
                            if (parentOn) {
                              const childIds = childSubs.map((item) => item.id);
                              setSelectedParentIds((list) =>
                                list.filter((id) => id !== parent.id),
                              );
                              setSelectedSubIds((list) =>
                                list.filter((id) => !childIds.includes(id)),
                              );
                              return;
                            }
                            setSelectedParentIds((list) => [...list, parent.id]);
                          }}
                          className="h-4 w-4 rounded border-fb-line accent-fb-pink"
                        />
                        {parent.name}
                      </label>
                      {childSubs.length ? (
                        <div className="mt-1.5 ml-6 flex flex-wrap gap-x-4 gap-y-1">
                          {childSubs.map((sub) => (
                            <label
                              key={sub.id}
                              className="flex items-center gap-1.5 text-[13px] text-fb-charcoal"
                            >
                              <input
                                type="checkbox"
                                checked={selectedSubIds.includes(sub.id)}
                                onChange={() => {
                                  const on = selectedSubIds.includes(sub.id);
                                  setSelectedSubIds((list) =>
                                    on
                                      ? list.filter((id) => id !== sub.id)
                                      : [...list, sub.id],
                                  );
                                  if (!on && !selectedParentIds.includes(parent.id)) {
                                    setSelectedParentIds((list) => [...list, parent.id]);
                                  }
                                }}
                                className="h-3.5 w-3.5 rounded border-fb-line accent-fb-pink"
                              />
                              {sub.name}
                            </label>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              <p className="mt-1 text-[11px] text-fb-mute">
                Tick every category and subcategory where this product should appear.
              </p>
            </div>
          </div>

          <div className="mt-3">
            <FieldLabel>Product idea for AI</FieldLabel>
            <textarea
              value={productIdea}
              onChange={(e) => setProductIdea(e.target.value)}
              rows={4}
              placeholder="Write what this product actually is: fabric, padding, fit, who it is for, special details..."
              className="w-full rounded-xl border border-fb-line px-3 py-2.5 text-sm outline-none focus:border-fb-pink"
            />
            <p className="mt-1 text-[11px] text-fb-mute">
              AI uses this as the source. Product ID becomes the SKU. Only colors and sizes written here are selected.
            </p>
          </div>

          {canFillWithAi ? (
            <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-fb-pink/30 bg-fb-pink-mist/60 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-fb-ink">
                  Fill other fields with AI
                </p>
                <p className="text-[11px] text-fb-mute">
                  Uses your product idea to fill description, SKU, listed sizes/colors, material, care, and SEO
                </p>
              </div>
              <button
                type="button"
                disabled={aiFilling}
                onClick={() => void fillWithAi()}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-fb-pink px-4 text-xs font-bold tracking-wide text-white uppercase transition hover:bg-fb-pink-deep disabled:opacity-60"
              >
                {aiFilling ? "Filling..." : "Fill with AI"}
              </button>
            </div>
          ) : (
            <p className="mt-3 text-[11px] text-fb-mute">
              Select name and at least one category first. Then AI can fill the rest.
            </p>
          )}
          {aiNote ? (
            <p className="mt-2 text-xs font-medium text-fb-green">{aiNote}</p>
          ) : null}

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between">
              <FieldLabel>Short Description</FieldLabel>
              <span className="text-[11px] text-fb-mute">
                {shortDesc.length}/150
              </span>
            </div>
            <textarea
              value={shortDesc}
              maxLength={150}
              onChange={(e) => setShortDesc(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-fb-line px-3 py-2.5 text-sm outline-none focus:border-fb-pink"
            />
          </div>

          <div className="mt-3">
            <FieldLabel>Full Description</FieldLabel>
            <textarea
              value={fullDesc}
              onChange={(e) => setFullDesc(e.target.value)}
              rows={7}
              className="w-full rounded-xl border border-fb-line px-3 py-3 text-sm outline-none focus:border-fb-pink"
            />
          </div>
        </article>

        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
            Product Media
          </h2>

          <div className="mt-4">
            <FieldLabel>Product Images</FieldLabel>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              multiple
              className="hidden"
              onChange={(e) => {
                pickImages(e.target.files);
                e.currentTarget.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="flex min-h-[140px] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-fb-pink/40 bg-fb-pink-mist/50 px-4 py-6 text-center"
            >
              <p className="text-sm font-semibold text-fb-ink">
                Click to upload images
              </p>
              <p className="mt-1 text-xs text-fb-mute">PNG, JPG, WEBP up to 8MB</p>
            </button>

            {imagePreviews.length ? (
              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
                {imagePreviews.map((src, index) => (
                  <div
                    key={`${src}-${index}`}
                    className="relative aspect-square overflow-hidden rounded-xl border border-fb-line"
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        if (index < existingImages.length) {
                          setExistingImages((list) => list.filter((_, i) => i !== index));
                        } else {
                          setImageFiles((list) =>
                            list.filter((_, i) => i !== index - existingImages.length),
                          );
                        }
                      }}
                      className="absolute top-1 right-1 rounded-full bg-white/90 px-1.5 text-xs text-rose-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="mt-6">
            <FieldLabel>Product Videos</FieldLabel>
            <input
              ref={videoInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              multiple
              className="hidden"
              onChange={(e) => {
                pickVideos(e.target.files);
                e.currentTarget.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="flex min-h-[110px] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-fb-pink/40 bg-fb-pink-mist/50 px-4 py-5 text-center"
            >
              <p className="text-sm font-semibold text-fb-ink">
                Click to upload videos
              </p>
              <p className="mt-1 text-xs text-fb-mute">MP4, WEBM, MOV up to 25MB</p>
            </button>

            <div className="mt-3 flex gap-2">
              <input
                value={videoUrlInput}
                onChange={(e) => setVideoUrlInput(e.target.value)}
                placeholder="Or paste YouTube / video URL"
                className="h-10 flex-1 rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
              <button
                type="button"
                onClick={addVideoUrl}
                className="h-10 rounded-xl border border-fb-pink px-3 text-xs font-semibold text-fb-pink"
              >
                + Add URL
              </button>
            </div>

            {videoPreviews.length ? (
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {videoPreviews.map((src, index) => (
                  <div
                    key={`${src}-${index}`}
                    className="relative overflow-hidden rounded-xl border border-fb-line bg-black"
                  >
                    {/youtube\.com|youtu\.be/i.test(src) ? (
                      <div className="flex aspect-video items-center justify-center bg-fb-pink-mist text-xs font-semibold text-fb-ink">
                        YouTube video
                      </div>
                    ) : (
                      <video src={src} muted className="aspect-video w-full object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (index < existingVideos.length) {
                          setExistingVideos((list) => list.filter((_, i) => i !== index));
                        } else {
                          setVideoFiles((list) =>
                            list.filter((_, i) => i !== index - existingVideos.length),
                          );
                        }
                      }}
                      className="absolute top-1 right-1 rounded-full bg-white/90 px-1.5 text-xs text-rose-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </article>
      </section>

      <section className="admin-card mt-4 p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
          Variants — Size, Color & Stock
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <FieldLabel>Number sizes</FieldLabel>
            <p className="mb-2 text-[11px] text-fb-mute">
              Line 1 on website: 32, 34, 36... Add any custom number too.
            </p>
            <div className="flex flex-wrap gap-2">
              {[...new Set([...numberSizePresets, ...selectedBands])].map((size) => {
                const active = selectedBands.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleValue(selectedBands, size, setSelectedBands)}
                    className={`min-w-12 rounded-xl border px-3 py-2 text-sm font-semibold ${
                      active
                        ? "border-fb-pink bg-fb-pink-wash text-fb-pink"
                        : "border-fb-line bg-white text-fb-charcoal"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={customBand}
                onChange={(e) => setCustomBand(e.target.value)}
                placeholder="Custom e.g. 44"
                className="h-10 flex-1 rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
              <button
                type="button"
                onClick={() => addCustom(customBand, selectedBands, setSelectedBands, setCustomBand)}
                className="h-10 rounded-xl border border-fb-pink px-3 text-xs font-semibold text-fb-pink"
              >
                + Add
              </button>
            </div>
          </div>

          <div>
            <FieldLabel>Letter sizes</FieldLabel>
            <p className="mb-2 text-[11px] text-fb-mute">
              Line 2 on website: A, B, C, D or S, M, L, XL. Add any custom letter too.
            </p>
            <div className="flex flex-wrap gap-2">
              {[...new Set([...letterSizePresets, ...selectedLetters])].map((size) => {
                const active = selectedLetters.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleValue(selectedLetters, size, setSelectedLetters)}
                    className={`min-w-12 rounded-xl border px-3 py-2 text-sm font-semibold ${
                      active
                        ? "border-fb-pink bg-fb-pink-wash text-fb-pink"
                        : "border-fb-line bg-white text-fb-charcoal"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={customLetter}
                onChange={(e) => setCustomLetter(e.target.value)}
                placeholder="Custom e.g. DD or XXL"
                className="h-10 flex-1 rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
              <button
                type="button"
                onClick={() =>
                  addCustom(customLetter, selectedLetters, setSelectedLetters, setCustomLetter)
                }
                className="h-10 rounded-xl border border-fb-pink px-3 text-xs font-semibold text-fb-pink"
              >
                + Add
              </button>
            </div>
          </div>

          <div>
            <FieldLabel>Select Colors</FieldLabel>
            <div className="grid grid-cols-3 gap-2">
              {colors.map((color) => {
                const active = selectedColors.includes(color.name);
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => toggleColor(color.name)}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-semibold ${
                      active
                        ? "border-fb-pink bg-fb-pink-wash text-fb-ink"
                        : "border-fb-line bg-white text-fb-charcoal"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ backgroundColor: color.value }}
                    />
                    {color.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
            Pricing & Inventory
          </h2>

          <div className="mt-4 space-y-3">
            <div>
              <FieldLabel required>Regular Price (PKR)</FieldLabel>
              <input
                value={regularPrice}
                onChange={(e) => setRegularPrice(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            {!bundleOn ? (
              <div>
                <FieldLabel>Sale Price (PKR)</FieldLabel>
                <input
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                  className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
                />
              </div>
            ) : null}

            <div className="rounded-xl border border-fb-line bg-fb-pink-mist/40 p-3">
              <Toggle
                checked={bundleOn}
                onChange={setBundleOn}
                label="Pack sale (e.g. 5 items in 5000)"
              />
              <p className="mt-2 text-xs text-fb-mute">
                Use this when the deal is for a set, like 5 pieces for one price.
              </p>
              {bundleOn ? (
                <div className="mt-3 space-y-3">
                  <div>
                    <FieldLabel required>How many items in this pack?</FieldLabel>
                    <input
                      type="number"
                      min={2}
                      value={packQty}
                      onChange={(e) => setPackQty(e.target.value)}
                      className="h-11 w-full rounded-xl border border-fb-line bg-white px-3 text-sm outline-none focus:border-fb-pink"
                    />
                  </div>
                  <div>
                    <FieldLabel required>Amount for the whole pack (PKR)</FieldLabel>
                    <input
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      placeholder="5000"
                      className="h-11 w-full rounded-xl border border-fb-line bg-white px-3 text-sm outline-none focus:border-fb-pink"
                    />
                    <p className="mt-1 text-xs text-fb-mute">
                      This is also the sale price the customer pays for 1 pack.
                    </p>
                  </div>
                  <div>
                    <FieldLabel>What price should shoppers see?</FieldLabel>
                    <div className="mt-1 grid grid-cols-1 gap-2">
                      <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-fb-line bg-white px-3 py-2.5 text-sm">
                        <input
                          type="radio"
                          name="pack-display"
                          checked={packDisplay === "unit"}
                          onChange={() => setPackDisplay("unit")}
                          className="mt-0.5"
                        />
                        <span>
                          <span className="font-semibold text-fb-ink">1 item price</span>
                          <span className="mt-0.5 block text-xs text-fb-mute">
                            System splits the pack amount. Shop shows the 1-piece
                            price, like Rs {packUnitNum ? packUnitNum.toLocaleString("en-PK") : "—"} ×{" "}
                            {packQtyNum || "5"}.
                          </span>
                        </span>
                      </label>
                      <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-fb-line bg-white px-3 py-2.5 text-sm">
                        <input
                          type="radio"
                          name="pack-display"
                          checked={packDisplay === "pack"}
                          onChange={() => setPackDisplay("pack")}
                          className="mt-0.5"
                        />
                        <span>
                          <span className="font-semibold text-fb-ink">Full pack price</span>
                          <span className="mt-0.5 block text-xs text-fb-mute">
                            Shop shows the whole pack amount
                            {packTotalNum
                              ? ` (Rs ${packTotalNum.toLocaleString("en-PK")})`
                              : ""}
                            .
                          </span>
                        </span>
                      </label>
                    </div>
                  </div>
                  {packUnitNum > 0 ? (
                    <p className="text-xs font-semibold text-fb-pink">
                      Preview: Rs {packUnitNum.toLocaleString("en-PK")} × {packQtyNum}
                      {" · "}
                      Pack Rs {packTotalNum.toLocaleString("en-PK")}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
            <div>
              <FieldLabel>Cost Price (PKR)</FieldLabel>
              <input
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <FieldLabel>Stock Quantity</FieldLabel>
              <input
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <FieldLabel>Low Stock Threshold</FieldLabel>
              <input
                value={lowStock}
                onChange={(e) => setLowStock(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <FieldLabel>Stock Status</FieldLabel>
              <select
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line bg-white px-3 text-sm outline-none"
              >
                <option>In Stock</option>
                <option>Low Stock</option>
                <option>Out of Stock</option>
              </select>
            </div>
            <Toggle
              checked={allowBackorders}
              onChange={setAllowBackorders}
              label="Allow Backorders"
            />
            <Toggle checked={isNew} onChange={setIsNew} label="Mark as New" />
            <Toggle
              checked={isBestSeller}
              onChange={setIsBestSeller}
              label="Best Seller"
            />
          </div>
        </article>

        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
            Additional Information
          </h2>

          <div className="mt-4 space-y-3">
            <div>
              <FieldLabel>Brand</FieldLabel>
              <input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <FieldLabel>Material</FieldLabel>
              <input
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <FieldLabel>Gender</FieldLabel>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line bg-white px-3 text-sm outline-none"
              >
                <option>Female</option>
                <option>Unisex</option>
              </select>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-fb-ink">
                  Care Instructions
                </span>
                <button
                  type="button"
                  disabled={aiCareFilling || !canFillWithAi}
                  onClick={() => void fillCareWithAi()}
                  className="h-8 shrink-0 rounded-lg border border-fb-pink px-2.5 text-[11px] font-semibold text-fb-pink disabled:opacity-60"
                >
                  {aiCareFilling ? "Generating..." : "Generate with AI"}
                </button>
              </div>
              <textarea
                value={care}
                onChange={(e) => setCare(e.target.value)}
                rows={4}
                placeholder="Hand wash cold&#10;Do not bleach&#10;Air dry only"
                className="w-full rounded-xl border border-fb-line px-3 py-2.5 text-sm outline-none focus:border-fb-pink"
              />
              <p className="mt-1 text-[11px] text-fb-mute">
                Uses the product title and categories. Silk gets different care than cotton or kitchen items.
              </p>
            </div>
            <div>
              <FieldLabel>Return Policy</FieldLabel>
              <select
                value={returnPolicy}
                onChange={(e) => setReturnPolicy(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line bg-white px-3 text-sm outline-none"
              >
                <option>7 Days Easy Return</option>
                <option>14 Days Return</option>
                <option>No Return</option>
              </select>
            </div>
          </div>
        </article>

        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
            Product Preview
          </h2>

          <div className="mt-4 overflow-hidden rounded-2xl border border-fb-line bg-white">
            <div className="relative aspect-[4/5] bg-fb-pink-mist">
              {imagePreviews[0] ? (
                <img
                  src={imagePreviews[0]}
                  alt={name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-fb-mute">
                  {name || "Product image"}
                </div>
              )}
            </div>
            <div className="p-4">
              <p className="text-base font-semibold text-fb-ink">
                {name || "Product name"}
              </p>
              <p className="mt-2 text-lg font-bold text-fb-ink">
                Rs.{" "}
                {Number(
                  bundleOn && packDisplay === "unit" && packUnitNum
                    ? packUnitNum
                    : salePrice || regularPrice || 0,
                ).toLocaleString("en-PK")}
                {salePrice && regularPrice ? (
                  <span className="ml-2 text-sm font-medium text-fb-mute line-through">
                    Rs. {Number(regularPrice).toLocaleString("en-PK")}
                  </span>
                ) : null}
              </p>
              {bundleOn && packUnitNum > 0 ? (
                <p className="mt-1 text-sm font-semibold text-fb-pink">
                  Rs {packUnitNum.toLocaleString("en-PK")} × {packQtyNum}
                </p>
              ) : null}
              <p className="mt-3 text-xs font-semibold text-fb-green">
                Availability: {stockStatus}
              </p>
            </div>
          </div>
        </article>
      </section>

      <section className="admin-card mt-4 p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
          Reviews & viewing
        </h2>
        <p className="mt-1 text-xs text-fb-mute">
          Set the numbers here. AI writes reviews about this product. Real reviews
          and live viewers still come from the website.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <FieldLabel>Rating (1-5)</FieldLabel>
            <input
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
            />
          </div>
          <div>
            <FieldLabel>Review count</FieldLabel>
            <input
              value={reviewCount}
              onChange={(e) => setReviewCount(e.target.value)}
              className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
            />
            {canGenerateReviews ? (
              <button
                type="button"
                disabled={aiReviewFilling}
                onClick={() => void generateReviews()}
                className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-xl border border-fb-pink bg-fb-pink-wash px-3 text-[11px] font-semibold text-fb-pink disabled:opacity-60"
              >
                {aiReviewFilling
                  ? "Writing reviews..."
                  : `Generate ${Math.min(25, reviewCountNum)} reviews with AI`}
              </button>
            ) : null}
          </div>
          <div>
            <FieldLabel>Sold count</FieldLabel>
            <input
              value={soldCount}
              onChange={(e) => setSoldCount(e.target.value)}
              className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
            />
          </div>
          <div>
            <FieldLabel>People viewing now</FieldLabel>
            <input
              value={viewingCount}
              onChange={(e) => setViewingCount(e.target.value)}
              className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
            />
          </div>
        </div>

        <div className="mt-5">
          <FieldLabel>Fake reviews</FieldLabel>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
            <input
              value={newReviewName}
              onChange={(e) => setNewReviewName(e.target.value)}
              placeholder="Name"
              className="h-11 rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
            />
            <input
              value={newReviewComment}
              onChange={(e) => setNewReviewComment(e.target.value)}
              placeholder="Review text"
              className="h-11 rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
            />
            <button
              type="button"
              disabled={addingReview}
              onClick={async () => {
                if (!newReviewComment.trim() && !newReviewFiles.length) return;
                try {
                  setAddingReview(true);
                  const images: string[] = [];
                  for (const file of newReviewFiles) {
                    images.push(await uploadImage(file, "reviews"));
                  }
                  setFakeReviews((list) => [
                    ...list,
                    {
                      name: newReviewName.trim() || "Customer",
                      rating: Number(newReviewRating || 5),
                      comment: newReviewComment.trim(),
                      images,
                    },
                  ]);
                  setNewReviewName("");
                  setNewReviewComment("");
                  setNewReviewRating("5");
                  setNewReviewFiles([]);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not add review image");
                } finally {
                  setAddingReview(false);
                }
              }}
              className="h-11 rounded-xl bg-fb-pink px-4 text-xs font-bold text-white uppercase disabled:opacity-60"
            >
              {addingReview ? "Adding..." : "Add"}
            </button>
          </div>
          <div className="mt-2 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`${star} star`}
                onClick={() => setNewReviewRating(String(star))}
                className={`text-xl leading-none ${
                  star <= Number(newReviewRating) ? "text-fb-pink" : "text-[#d1d5db]"
                }`}
              >
                ★
              </button>
            ))}
          </div>
          <label className="mt-2 inline-flex h-10 cursor-pointer items-center rounded-xl border border-dashed border-fb-pink/40 px-3 text-xs font-semibold text-fb-pink">
            + Add pictures
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || []).slice(0, 4);
                setNewReviewFiles(files);
                e.currentTarget.value = "";
              }}
            />
          </label>
          {newReviewFiles.length ? (
            <p className="mt-1 text-[11px] text-fb-mute">
              {newReviewFiles.length} picture selected
            </p>
          ) : null}

          {fakeReviews.length ? (
            <div className="mt-3 space-y-2">
              {fakeReviews.map((review, index) => (
                <div
                  key={`${review.name}-${index}`}
                  className="flex items-start justify-between gap-3 rounded-xl border border-fb-line bg-fb-cream/40 px-3 py-2"
                >
                  <div>
                    <p className="text-xs font-semibold text-fb-ink">
                      {review.name} · {"★".repeat(review.rating)}
                    </p>
                    <p className="text-sm text-fb-charcoal">{review.comment}</p>
                    {review.images?.length ? (
                      <div className="mt-2 flex gap-2">
                        {review.images.map((src) => (
                          <img
                            key={src}
                            src={src}
                            alt=""
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFakeReviews((list) => list.filter((_, i) => i !== index))
                    }
                    className="text-xs font-semibold text-rose-600"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="admin-card mt-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
              Content for social media
            </h2>
            <p className="mt-1 text-xs text-fb-mute">
              AI writes a pretty Facebook and Instagram post with emojis,
              hashtags, and the buy link. If the product is on sale, the sale
              is included. Copy and paste it on your page.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={aiSocialFilling || !canFillWithAi}
              onClick={() => void generateSocialContent()}
              className="h-9 rounded-lg border border-fb-pink px-3 text-[11px] font-semibold text-fb-pink disabled:opacity-60"
            >
              {aiSocialFilling ? "Writing..." : "Generate with AI"}
            </button>
            <button
              type="button"
              disabled={!socialContent.trim()}
              onClick={() => void copyText(socialContent, setSocialCopied)}
              className="h-9 rounded-lg border border-fb-line px-3 text-[11px] font-semibold text-fb-charcoal disabled:opacity-60"
            >
              {socialCopied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
        <textarea
          value={socialContent}
          onChange={(e) => setSocialContent(e.target.value)}
          rows={12}
          placeholder="Generate a post, then paste it on Facebook or Instagram."
          className="mt-3 w-full rounded-xl border border-fb-line px-3 py-2.5 text-sm outline-none focus:border-fb-pink"
        />

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
              Text for ads
            </h2>
            <p className="mt-1 text-xs text-fb-mute">
              4 headlines, 4 primary texts, and 4 descriptions. If the product is
              on sale, it writes a bumper offer with the product name and price.
              Pick one of each for Facebook / Instagram ads.
            </p>
          </div>
          <button
            type="button"
            disabled={!adsContent.trim()}
            onClick={() => void copyText(adsContent, setAdsCopied)}
            className="h-9 rounded-lg border border-fb-line px-3 text-[11px] font-semibold text-fb-charcoal disabled:opacity-60"
          >
            {adsCopied ? "Copied" : "Copy"}
          </button>
        </div>
        <textarea
          value={adsContent}
          onChange={(e) => setAdsContent(e.target.value)}
          rows={22}
          placeholder="Generate ads: 4 headlines, 4 primary texts, 4 descriptions."
          className="mt-3 w-full rounded-xl border border-fb-line px-3 py-2.5 text-sm outline-none focus:border-fb-pink"
        />
      </section>

      <section className="admin-card mt-4 p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
          SEO — Search Engine Optimization
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div>
            <FieldLabel>Meta Title</FieldLabel>
            <input
              value={metaTitle}
              maxLength={60}
              onChange={(e) => setMetaTitle(e.target.value)}
              className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
            />
          </div>
          <div>
            <FieldLabel>URL Slug</FieldLabel>
            <input
              value={slug}
              onChange={(e) => {
                setSlugLocked(true);
                setSlug(slugify(e.target.value));
              }}
              className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
            />
            <p className="mt-1 text-xs text-fb-mute">
              Preview: femalebazaar.com/products/{slug || "product-slug"}
            </p>
          </div>
          <div className="lg:col-span-2">
            <FieldLabel>Meta Description</FieldLabel>
            <textarea
              value={metaDesc}
              maxLength={160}
              onChange={(e) => setMetaDesc(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-fb-line px-3 py-2.5 text-sm outline-none focus:border-fb-pink"
            />
          </div>
          <div className="lg:col-span-2">
            <FieldLabel>Meta Keywords</FieldLabel>
            <textarea
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              rows={2}
              placeholder="Comma separated tags"
              className="w-full rounded-xl border border-fb-line px-3 py-2.5 text-sm outline-none focus:border-fb-pink"
            />
          </div>
        </div>
      </section>

      <div className="sticky bottom-3 mt-4 flex flex-col gap-2 rounded-2xl border border-fb-line bg-white/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/products"
          className="inline-flex h-10 items-center justify-center rounded-xl border border-fb-line px-4 text-xs font-semibold text-fb-charcoal"
        >
          Cancel
        </Link>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            disabled={saving}
            onClick={() => save("Inactive")}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-fb-line px-4 text-xs font-semibold text-fb-charcoal disabled:opacity-60"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => save("Active")}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-fb-pink px-5 text-xs font-bold tracking-wide text-white uppercase transition hover:bg-fb-pink-deep disabled:opacity-60"
          >
            {saving ? "Saving..." : editing ? "Update Product" : "Publish Product"}
          </button>
        </div>
      </div>
    </main>
  );
}
