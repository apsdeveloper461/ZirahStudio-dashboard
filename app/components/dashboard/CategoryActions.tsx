"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function frontendCategoryUrl(slug: string, parentSlug?: string | null) {
  const base =
    process.env.NEXT_PUBLIC_FRONTEND_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";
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
  status,
  onDelete,
  onStatus,
}: {
  id: string;
  name: string;
  status?: string;
  onDelete: (id: string, name: string) => void;
  onStatus?: (id: string, nextStatus: "Active" | "Inactive") => void;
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
    const menu = menuRef.current;
    const width = Math.max(160, menu?.offsetWidth ?? 160);
    const height = menu?.offsetHeight ?? 180;
    const gap = 6;
    const pad = 8;
    const left = Math.min(
      Math.max(pad, rect.right - width),
      window.innerWidth - width - pad,
    );
    const spaceBelow = window.innerHeight - rect.bottom - gap;
    const openUp = spaceBelow < height + pad;
    let top = openUp ? rect.top - height - gap : rect.bottom + gap;
    top = Math.max(pad, Math.min(top, window.innerHeight - height - pad));
    setPos({ top, left });
  }

  function toggle() {
    setOpen((v) => !v);
  }

  useLayoutEffect(() => {
    if (!open) return;
    placeMenu();
    const id = window.requestAnimationFrame(placeMenu);
    return () => window.cancelAnimationFrame(id);
  }, [open]);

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
              className="fixed z-[120] max-h-[min(240px,calc(100vh-16px))] min-w-[160px] overflow-y-auto rounded-xl border border-fb-line bg-white py-1 shadow-[0_12px_30px_rgba(17,24,39,0.16)]"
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
              {onStatus ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onStatus(
                      id,
                      status === "Active" ? "Inactive" : "Active",
                    );
                  }}
                  className="block w-full px-3 py-2 text-left text-[13px] font-medium text-fb-ink hover:bg-fb-pink-wash hover:text-fb-pink"
                >
                  {status === "Active" ? "Set Inactive" : "Set Active"}
                </button>
              ) : null}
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
