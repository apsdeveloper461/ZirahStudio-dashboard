"use client";

import { useEffect, useRef, useState } from "react";
import { logout } from "@/app/login/actions";
import { IconChevronDown } from "./icons";

type UserMenuProps = {
  name: string;
  email: string;
};

export default function UserMenu({ name, email }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const initial = (name || email || "A").charAt(0).toUpperCase();

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2.5 rounded-full py-1 pr-1 pl-1 transition hover:bg-[#f9fafb] sm:pr-2"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e5e7eb] text-[11px] font-bold text-[#4b5563]">
          {initial}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block max-w-[140px] truncate text-sm leading-none font-semibold text-fb-ink">
            {name}
          </span>
          <span className="mt-1 block max-w-[140px] truncate text-[11px] leading-none text-fb-mute">
            {email}
          </span>
        </span>
        <IconChevronDown className="hidden text-fb-mute sm:block" />
      </button>

      {open ? (
        <div className="absolute top-[calc(100%+8px)] right-0 z-40 w-52 rounded-xl border border-fb-line bg-white py-1 shadow-lg">
          <form action={logout}>
            <button
              type="submit"
              className="flex w-full px-3 py-2 text-left text-sm text-fb-ink transition hover:bg-[#f9fafb]"
            >
              Sign out
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
