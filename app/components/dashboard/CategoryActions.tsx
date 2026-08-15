"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function frontendCategoryUrl(slug: string, parentSlug?: string | null) {
  const base =
    process.env.NEXT_PUBLIC_FRONTEND_URL?.replace(/\/$/, "") ||
    "http://localhost:3001";
  const params = new URLSearchParams();
  if (parentSlug) {
    params.set("category", parentSlug);
    params.set("sub", slug);
  } else {
    params.set("category", slug);
  }
  return `${base}/collections?${params.toString()}`;
}

export default function CategoryActions({
  id,
  name,
  onDelete,
}: {
  id: string;
  name: string;
  onDelete: (id: string, name: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  function placeMenu() {
    const button = buttonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const width = 160;
    const left = Math.min(
      Math.max(8, rect.right - width),
      window.innerWidth - width - 8,
    );
    setPos({ top: rect.bottom + 6, left });
  }

  function toggle() {
    if (!open) placeMenu();
    setOpen((v) => !v);
  }

  useEffect(() => {
    if (!open) return;

    function onClick(e: MouseEvent) {
      const target = e.target as Node;
      if (buttonRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onReposition() {
      placeMenu();
    }

    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label="More actions"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={toggle}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-fb-mute hover:bg-fb-pink-wash hover:text-fb-pink"
      >
        <span className="flex flex-col items-center gap-[3px]" aria-hidden>
          <span className="h-[3.5px] w-[3.5px] rounded-full bg-current" />
          <span className="h-[3.5px] w-[3.5px] rounded-full bg-current" />
          <span className="h-[3.5px] w-[3.5px] rounded-full bg-current" />
        </span>
      </button>

      {open
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId}
              role="menu"
              style={{ top: pos.top, left: pos.left }}
              className="fixed z-[80] min-w-[160px] rounded-xl border border-fb-line bg-white py-1 shadow-[0_12px_30px_rgba(17,24,39,0.16)]"
            >
              <Link
                href={`/categories/${id}/edit`}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="block px-3 py-2 text-[13px] font-medium text-fb-ink hover:bg-fb-pink-wash hover:text-fb-pink"
              >
                Edit
              </Link>
              <Link
                href={`/categories/${id}/preview`}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="block px-3 py-2 text-[13px] font-medium text-fb-ink hover:bg-fb-pink-wash hover:text-fb-pink"
              >
                Preview
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onDelete(id, name);
                }}
                className="block w-full px-3 py-2 text-left text-[13px] font-medium text-rose-600 hover:bg-rose-50"
              >
                Delete
              </button>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
