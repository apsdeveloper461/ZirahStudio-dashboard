"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  createCategory,
  fetchCategories,
  fetchCategory,
  updateCategory,
  uploadImage,
  type Category,
} from "@/app/lib/api";
import CategoryTabs from "./CategoryTabs";

function FieldLabel({
  children,
  required,
  hint,
}: {
  children: React.ReactNode;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div className="mb-1.5">
      <label className="block text-[13px] font-semibold text-fb-ink">
        {children}
        {required ? <span className="text-fb-pink"> *</span> : null}
      </label>
      {hint ? <p className="mt-0.5 text-[11px] text-fb-mute">{hint}</p> : null}
    </div>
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
      className="flex items-center justify-between gap-3 rounded-lg border border-fb-line bg-white px-3 py-3 text-left"
    >
      <span className="text-[13px] font-medium text-fb-ink">{label}</span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-fb-pink" : "bg-[#d1d5db]"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </span>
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

function UploadBox({
  title,
  hint,
  tall,
  accept = "image/png,image/jpeg,image/webp,image/gif,image/svg+xml",
  maxMb,
  file,
  preview,
  onFile,
}: {
  title: string;
  hint: string;
  tall?: boolean;
  accept?: string;
  maxMb: number;
  file: File | null;
  preview: string;
  onFile: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function pick(next?: File) {
    if (!next) return;
    if (!next.type.startsWith("image/")) {
      window.alert("Please choose an image file.");
      return;
    }
    if (next.size > maxMb * 1024 * 1024) {
      window.alert(`Image must be ${maxMb}MB or smaller.`);
      return;
    }
    onFile(next);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
      }}
      onDragOver={(e) => {
        e.preventDefault();
      }}
      onDrop={(e) => {
        e.preventDefault();
        pick(e.dataTransfer.files?.[0]);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#d1d5db] bg-[#fafafa] px-4 text-center ${
        tall ? "min-h-[140px]" : "min-h-[120px]"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.currentTarget.value = "";
        }}
      />
      {preview ? (
        <img
          src={preview}
          alt={file?.name || "Selected image"}
          className={`max-w-full object-contain ${tall ? "max-h-28" : "max-h-20"}`}
        />
      ) : (
        <>
          <p className="text-[13px] font-semibold text-fb-ink">{title}</p>
          <p className="mt-1 text-[11px] text-fb-mute">{hint}</p>
        </>
      )}
      <span className="admin-btn mt-3 h-9 px-3 text-[11px]">
        {file ? "Change File" : "Browse Files"}
      </span>
      {file ? (
        <p className="mt-2 max-w-full truncate text-[11px] text-fb-mute">
          {file.name}
        </p>
      ) : null}
    </div>
  );
}

export default function AddCategoryPage({ categoryId }: { categoryId?: string }) {
  return (
    <Suspense fallback={<main className="p-6 text-sm text-fb-mute">Loading...</main>}>
      <AddCategoryForm categoryId={categoryId} />
    </Suspense>
  );
}

function AddCategoryForm({ categoryId }: { categoryId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editing = Boolean(categoryId);
  const isSubQuery = searchParams.get("type") === "sub";
  const parentFromQuery = searchParams.get("parent");
  const [parents, setParents] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [parent, setParent] = useState(parentFromQuery || "none");
  const isSub = isSubQuery || (editing && parent !== "none");
  const [description, setDescription] = useState("");
  const [displayType, setDisplayType] = useState<"standard" | "featured">(
    "standard",
  );
  const [metaTitle, setMetaTitle] = useState("");
  const [metaKeywords, setMetaKeywords] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [canonical, setCanonical] = useState("");
  const [focusKeyword, setFocusKeyword] = useState("");
  const [thumbShape, setThumbShape] = useState("Square");
  const [perPage, setPerPage] = useState("12");
  const [sortBy, setSortBy] = useState("Newest");
  const [showInMenu, setShowInMenu] = useState(true);
  const [showInHome, setShowInHome] = useState(false);
  const [menuOrder, setMenuOrder] = useState("1");
  const [status, setStatus] = useState("Active");
  const [notes, setNotes] = useState("");
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [bannerPreview, setBannerPreview] = useState("");
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [existingBannerUrl, setExistingBannerUrl] = useState<string | null>(null);
  const [aiFilling, setAiFilling] = useState(false);
  const [aiNote, setAiNote] = useState("");

  useEffect(() => {
    fetchCategories("parent")
      .then((res) => setParents(res.items.filter((item) => item.id !== categoryId)))
      .catch(() => setParents([]));
  }, [categoryId]);

  useEffect(() => {
    if (!categoryId) return;
    fetchCategory(categoryId)
      .then(({ item }) => {
        setName(item.name);
        setSlug(item.slug);
        setParent(item.parent_id || "none");
        setDescription(item.description || "");
        setStatus(item.status || "Active");
        setShowInMenu(item.show_in_menu);
        setShowInHome(item.show_in_home);
        setMenuOrder(String(item.sort_order || 0));
        setExistingImageUrl(item.image_url);
        setImagePreview(item.image_url || "");
        setExistingBannerUrl(item.banner_url);
        setBannerPreview(item.banner_url || "");
        if (item.show_in_home) setDisplayType("featured");
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not load category");
      });
  }, [categoryId]);

  useEffect(() => {
    if (!iconFile) {
      setIconPreview("");
      return;
    }
    const url = URL.createObjectURL(iconFile);
    setIconPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [iconFile]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(existingImageUrl || "");
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile, existingImageUrl]);

  useEffect(() => {
    if (!bannerFile) {
      setBannerPreview(existingBannerUrl || "");
      return;
    }
    const url = URL.createObjectURL(bannerFile);
    setBannerPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [bannerFile, existingBannerUrl]);

  async function save(nextStatus: string) {
    try {
      setSaving(true);
      setError("");
      if (!name.trim()) {
        setError("Category name is required");
        return;
      }
      if (isSub && parent === "none") {
        setError("Pick a parent category for a subcategory");
        return;
      }
      let imageUrl = existingImageUrl;
      if (imageFile) imageUrl = await uploadImage(imageFile);
      else if (iconFile) imageUrl = await uploadImage(iconFile);

      let bannerUrl = existingBannerUrl;
      if (bannerFile) bannerUrl = await uploadImage(bannerFile);

      const payload = {
        name: name.trim(),
        slug,
        description,
        parent_id: parent === "none" ? null : parent,
        image_url: imageUrl,
        banner_url: bannerUrl,
        status: nextStatus,
        show_in_menu: showInMenu,
        show_in_home: showInHome || displayType === "featured",
        sort_order: Number(menuOrder || 0),
      };

      if (categoryId) await updateCategory(categoryId, payload);
      else await createCategory(payload);
      router.push(isSub ? "/subcategories" : "/categories");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save category");
    } finally {
      setSaving(false);
    }
  }

  async function dataUrlToFile(dataUrl: string, filename: string) {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    return new File([blob], filename, { type: blob.type || "image/png" });
  }

  async function requestAiImage(
    kind: "icon" | "image" | "banner",
    parentName = "",
  ) {
    const res = await fetch("/api/ai/category-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), kind, parentName }),
    });
    const body = (await res.json().catch(() => ({}))) as {
      error?: string;
      dataUrl?: string;
    };
    if (!res.ok || !body.dataUrl) {
      throw new Error(body.error || `Could not generate ${kind}`);
    }
    return body.dataUrl;
  }

  async function generateAllWithAi() {
    const categoryName = name.trim();
    if (!categoryName) {
      setError("Write the category name first");
      return;
    }

    const parentName =
      parent === "none"
        ? ""
        : parents.find((item) => item.id === parent)?.name || "";
    const isSubcategory = isSub || Boolean(parentName);

    if (isSubcategory && !parentName) {
      setError("Pick a parent category first");
      return;
    }

    try {
      setAiFilling(true);
      setError("");
      setAiNote("Writing fields...");

      const fillRes = await fetch("/api/ai/category-fill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: categoryName,
          parentName,
          isSubcategory,
        }),
      });
      const fill = (await fillRes.json().catch(() => ({}))) as {
        error?: string;
        slug?: string;
        description?: string;
        metaTitle?: string;
        metaKeywords?: string;
        metaDescription?: string;
        canonical?: string;
        focusKeyword?: string;
        displayType?: "standard" | "featured";
        showInMenu?: boolean;
        showInHome?: boolean;
        notes?: string;
        thumbShape?: string;
        perPage?: string;
        sortBy?: string;
      };
      if (!fillRes.ok) {
        throw new Error(fill.error || "Could not fill fields with AI");
      }

      if (fill.slug) setSlug(fill.slug);
      if (fill.description) setDescription(fill.description);
      if (fill.metaTitle) setMetaTitle(fill.metaTitle);
      if (fill.metaKeywords) setMetaKeywords(fill.metaKeywords);
      if (fill.metaDescription) setMetaDesc(fill.metaDescription);
      if (fill.canonical) setCanonical(fill.canonical);
      if (fill.focusKeyword) setFocusKeyword(fill.focusKeyword);
      if (fill.displayType) setDisplayType(fill.displayType);
      if (typeof fill.showInMenu === "boolean") setShowInMenu(fill.showInMenu);
      if (typeof fill.showInHome === "boolean") setShowInHome(fill.showInHome);
      if (fill.notes) setNotes(fill.notes);
      if (fill.thumbShape) setThumbShape(fill.thumbShape);
      if (fill.perPage) setPerPage(fill.perPage);
      if (fill.sortBy) setSortBy(fill.sortBy);

      setAiNote("Generating icon, image, and banner...");
      const fileSlug = slugify(fill.slug || categoryName) || "category";
      const results = await Promise.allSettled([
        requestAiImage("icon", parentName),
        requestAiImage("image", parentName),
        requestAiImage("banner", parentName),
      ]);

      if (results[0].status === "fulfilled") {
        setIconFile(await dataUrlToFile(results[0].value, `${fileSlug}-icon.png`));
      }
      if (results[1].status === "fulfilled") {
        setExistingImageUrl(null);
        setImageFile(await dataUrlToFile(results[1].value, `${fileSlug}-image.png`));
      }
      if (results[2].status === "fulfilled") {
        setExistingBannerUrl(null);
        setBannerFile(await dataUrlToFile(results[2].value, `${fileSlug}-banner.png`));
      }

      const failed = results.filter((item) => item.status === "rejected");
      if (failed.length === 3) {
        const first = failed[0] as PromiseRejectedResult;
        throw new Error(
          first.reason instanceof Error
            ? first.reason.message
            : "Could not generate images",
        );
      }
      setAiNote(
        failed.length
          ? "Fields were filled. Some images failed. Try again."
          : "AI filled the fields and images. Review them before saving.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate with AI");
    } finally {
      setAiFilling(false);
    }
  }

  return (
    <main className="bg-fb-cream px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            {editing ? "Edit" : "Add New"} {isSub ? "Subcategory" : "Category"}
          </h1>
          <p className="mt-2 text-[13px] text-fb-mute">
            <Link href="/" className="hover:text-fb-ink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <Link href="/categories" className="hover:text-fb-ink">
              Categories
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">
              {editing ? "Edit" : "Add New"} {isSub ? "Subcategory" : "Category"}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href={isSub ? "/subcategories" : "/categories"} className="admin-btn">
            Cancel
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={() => save("Inactive")}
            className="admin-btn"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => save("Active")}
            className="admin-btn admin-btn-primary"
          >
            {saving ? "Saving..." : editing ? "Update" : "Save & Publish"}
          </button>
        </div>
      </div>

      <CategoryTabs />

      {error ? (
        <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      {/* Category info + media */}
      <section className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_0.9fr]">
        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-[15px] font-semibold text-fb-ink">
            Category Information
          </h2>

          <div className="mt-4 space-y-3.5">
            <div>
              <FieldLabel
                required
                hint="Keep it short and clear for customers."
              >
                Category Name
              </FieldLabel>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSlug(slugify(e.target.value));
                }}
                className="h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none focus:border-fb-pink"
              />
            </div>

            {name.trim() ? (
              <div className="flex flex-col gap-2 rounded-xl border border-fb-pink/30 bg-fb-pink-mist/60 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[13px] font-semibold text-fb-ink">
                    Generate all with AI
                  </p>
                  <p className="text-[11px] text-fb-mute">
                    {isSub || parent !== "none"
                      ? "Fills SEO, description, icon, image, and banner for this subcategory"
                      : "Fills SEO, description, icon, image, and banner"}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={aiFilling}
                  onClick={() => void generateAllWithAi()}
                  className="admin-btn admin-btn-primary disabled:opacity-60"
                >
                  {aiFilling ? "Generating..." : "Generate all with AI"}
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-fb-mute">
                Write the name first, then AI can fill the rest.
              </p>
            )}
            {aiNote ? (
              <p className="text-[12px] font-medium text-fb-green">{aiNote}</p>
            ) : null}

            <div>
              <FieldLabel
                required
                hint="Used in category URL. Auto-generated from name."
              >
                Slug (URL)
              </FieldLabel>
              <input
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                className="h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none focus:border-fb-pink"
              />
            </div>

            <div>
              <FieldLabel hint="Leave as None for top-level category.">
                Parent Category
              </FieldLabel>
              <select
                value={parent}
                onChange={(e) => setParent(e.target.value)}
                className="h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
              >
                <option value="none">None (Top Level Category)</option>
                {parents.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <FieldLabel>Description</FieldLabel>
              <div className="overflow-hidden rounded-lg border border-fb-line">
                <div className="flex flex-wrap gap-1 border-b border-fb-line bg-[#fafafa] px-2 py-2 text-[11px] text-fb-mute">
                  {["B", "I", "U", "• List", "1. List", "Link", "Image"].map(
                    (tool) => (
                      <span
                        key={tool}
                        className="rounded border border-fb-line bg-white px-2 py-1 font-semibold"
                      >
                        {tool}
                      </span>
                    ),
                  )}
                </div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  className="w-full px-3 py-3 text-[13px] outline-none"
                />
              </div>
            </div>

            <div>
              <FieldLabel>Display Type</FieldLabel>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDisplayType("standard")}
                  className={`rounded-lg border px-3 py-3 text-left transition ${
                    displayType === "standard"
                      ? "border-fb-pink bg-fb-pink-wash"
                      : "border-fb-line bg-white"
                  }`}
                >
                  <p
                    className={`text-[13px] font-semibold ${
                      displayType === "standard" ? "text-fb-pink" : "text-fb-ink"
                    }`}
                  >
                    Standard
                  </p>
                  <p className="mt-0.5 text-[11px] text-fb-mute">
                    Normal category listing
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayType("featured")}
                  className={`rounded-lg border px-3 py-3 text-left transition ${
                    displayType === "featured"
                      ? "border-fb-pink bg-fb-pink-wash"
                      : "border-fb-line bg-white"
                  }`}
                >
                  <p
                    className={`text-[13px] font-semibold ${
                      displayType === "featured" ? "text-fb-pink" : "text-fb-ink"
                    }`}
                  >
                    Featured
                  </p>
                  <p className="mt-0.5 text-[11px] text-fb-mute">
                    Highlight on homepage
                  </p>
                </button>
              </div>
            </div>

            <div>
              <FieldLabel hint="Optional small icon for menus.">Icon</FieldLabel>
              <UploadBox
                title="Upload category icon"
                hint="PNG/SVG · Max 1MB"
                maxMb={1}
                file={iconFile}
                preview={iconPreview}
                onFile={setIconFile}
              />
            </div>
          </div>
        </article>

        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-[15px] font-semibold text-fb-ink">
            Category Images
          </h2>

          <div className="mt-4 space-y-5">
            <div>
              <FieldLabel required hint="Recommended: 600 × 600 px">
                Category Image
              </FieldLabel>
              <UploadBox
                title="Drag & drop image here"
                hint="PNG, JPG up to 5MB"
                tall
                accept="image/png,image/jpeg,image/webp,image/gif"
                maxMb={5}
                file={imageFile}
                preview={imagePreview}
                onFile={setImageFile}
              />
              <div className="relative mt-3 overflow-hidden rounded-lg border border-fb-line bg-[#fce7f3]">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt={name || "Category"}
                    className="aspect-square w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-square items-center justify-center text-[13px] font-semibold text-fb-mute">
                    Preview · {name || "Category"}
                  </div>
                )}
                {imagePreview ? (
                  <button
                    type="button"
                    aria-label="Remove image"
                    onClick={() => {
                      setImageFile(null);
                      setExistingImageUrl(null);
                    }}
                    className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-fb-red shadow"
                  >
                    ⌫
                  </button>
                ) : null}
              </div>
            </div>

            <div>
              <FieldLabel hint="Optional · Recommended: 1200 × 400 px">
                Category Banner
              </FieldLabel>
              <UploadBox
                title="Upload banner image"
                hint="PNG, JPG up to 8MB"
                accept="image/png,image/jpeg,image/webp,image/gif"
                maxMb={8}
                file={bannerFile}
                preview={bannerPreview}
                onFile={setBannerFile}
              />
              <div className="relative mt-3 overflow-hidden rounded-lg border border-fb-line bg-[#ffe4ef]">
                {bannerPreview ? (
                  <img
                    src={bannerPreview}
                    alt="Banner"
                    className="aspect-[3/1] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[3/1] items-center justify-center text-[12px] font-semibold text-fb-mute">
                    Banner preview
                  </div>
                )}
                {bannerPreview ? (
                  <button
                    type="button"
                    aria-label="Remove banner"
                    onClick={() => {
                      setBannerFile(null);
                      setExistingBannerUrl(null);
                    }}
                    className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-fb-red shadow"
                  >
                    ⌫
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* SEO */}
      <section className="admin-card mt-4 p-4 sm:p-5">
        <h2 className="text-[15px] font-semibold text-fb-ink">SEO Settings</h2>
        <div className="mt-4 grid grid-cols-1 gap-3.5 lg:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <FieldLabel>Meta Title</FieldLabel>
              <span className="text-[11px] text-fb-mute">{metaTitle.length}/60</span>
            </div>
            <input
              value={metaTitle}
              maxLength={60}
              onChange={(e) => setMetaTitle(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
          <div>
            <FieldLabel hint="Comma separated keywords">Meta Keywords</FieldLabel>
            <input
              value={metaKeywords}
              onChange={(e) => setMetaKeywords(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
          <div className="lg:col-span-2">
            <div className="mb-1.5 flex items-center justify-between">
              <FieldLabel>Meta Description</FieldLabel>
              <span className="text-[11px] text-fb-mute">{metaDesc.length}/160</span>
            </div>
            <textarea
              value={metaDesc}
              maxLength={160}
              onChange={(e) => setMetaDesc(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-fb-line px-3 py-2.5 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
          <div>
            <FieldLabel hint="Leave empty to use default category URL">
              Canonical URL
            </FieldLabel>
            <input
              value={canonical}
              onChange={(e) => setCanonical(e.target.value)}
              placeholder="https://femalebazaar.com/category/bras"
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
          <div>
            <FieldLabel>Focus Keyword</FieldLabel>
            <input
              value={focusKeyword}
              onChange={(e) => setFocusKeyword(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
        </div>
      </section>

      {/* Display settings */}
      <section className="admin-card mt-4 p-4 sm:p-5">
        <h2 className="text-[15px] font-semibold text-fb-ink">Display Settings</h2>
        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          <div>
            <FieldLabel>Thumbnail Shape</FieldLabel>
            <select
              value={thumbShape}
              onChange={(e) => setThumbShape(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
            >
              <option>Square</option>
              <option>Circle</option>
              <option>Rounded</option>
            </select>
          </div>
          <div>
            <FieldLabel>Products Per Page</FieldLabel>
            <input
              type="number"
              value={perPage}
              onChange={(e) => setPerPage(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
          <div>
            <FieldLabel>Default Sort By</FieldLabel>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
            >
              <option>Newest</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
              <option>Best Selling</option>
            </select>
          </div>
          <Toggle
            checked={showInMenu}
            onChange={setShowInMenu}
            label="Show in Menu"
          />
          <Toggle
            checked={showInHome}
            onChange={setShowInHome}
            label="Show in Homepage"
          />
          <div>
            <FieldLabel>Menu Order</FieldLabel>
            <input
              type="number"
              value={menuOrder}
              onChange={(e) => setMenuOrder(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
        </div>
      </section>

      {/* Additional + Preview */}
      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-[15px] font-semibold text-fb-ink">
            Additional Information
          </h2>
          <div className="mt-4 space-y-3.5">
            <div>
              <FieldLabel>Status</FieldLabel>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={`h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] font-semibold outline-none ${
                  status === "Active" ? "text-fb-green" : "text-fb-ink"
                }`}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
            <div>
              <FieldLabel hint="Only visible to admin team.">
                Notes (Internal)
              </FieldLabel>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={5}
                placeholder="Write internal notes..."
                className="w-full rounded-lg border border-fb-line px-3 py-2.5 text-[13px] outline-none focus:border-fb-pink"
              />
            </div>
          </div>
        </article>

        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-[15px] font-semibold text-fb-ink">Preview</h2>

          <div className="mt-4 rounded-lg border border-fb-line p-3">
            <p className="text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
              Category Preview
            </p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#fce7f3] text-sm font-bold text-fb-ink">
                {(name || "C").slice(0, 1)}
              </span>
              <div>
                <p className="text-[15px] font-semibold text-fb-ink">
                  {name || "Category name"}
                </p>
                <p className="text-[12px] text-fb-mute">
                  {displayType === "featured" ? "Featured" : "Standard"} ·{" "}
                  {status}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-lg border border-fb-line p-3">
            <p className="text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
              URL Preview
            </p>
            <p className="mt-2 break-all text-[13px] text-fb-ink">
              femalebazaar.com/category/{slug || "category-slug"}
            </p>
          </div>
        </article>
      </section>

      {/* Sticky footer */}
      <div className="sticky bottom-3 mt-4 flex flex-col gap-2 rounded-[10px] border border-fb-line bg-white/95 p-3 shadow-sm backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <Link href={isSub ? "/subcategories" : "/categories"} className="admin-btn justify-center">
          Cancel
        </Link>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            disabled={saving}
            onClick={() => save("Inactive")}
            className="admin-btn justify-center"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => save("Active")}
            className="admin-btn admin-btn-primary justify-center"
          >
            {saving ? "Saving..." : editing ? "Update" : "Save & Publish"}
          </button>
        </div>
      </div>
    </main>
  );
}
