"use client";

import { IconBell, IconMenu } from "./icons";
import UserMenu from "./UserMenu";
import { timeAgo, useNotifications } from "./NotificationsProvider";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type HeaderProps = {
  onMenuClick: () => void;
  user: {
    name: string;
    email: string;
  };
};

export default function Header({ onMenuClick, user }: HeaderProps) {
  const { items, unseen, markSeen } = useNotifications();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const count = unseen.length;

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    }
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-fb-line bg-white">
      <div className="flex h-[60px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-7">
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={onMenuClick}
          className="flex h-9 w-9 items-center justify-center rounded-md text-[#4b5563] transition hover:bg-[#f3f4f6]"
        >
          <IconMenu />
        </button>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="relative" ref={boxRef}>
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setOpen((value) => !value)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#4b5563] transition hover:bg-[#f3f4f6]"
            >
              <IconBell />
              {count > 0 ? (
                <span className="absolute top-0.5 right-0.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[9px] font-bold text-white">
                  {count > 99 ? "99+" : count}
                </span>
              ) : null}
            </button>
            {open ? (
              <div className="absolute right-0 z-50 mt-2 w-[320px] overflow-hidden rounded-2xl border border-fb-line bg-white shadow-lg">
                <div className="flex items-center justify-between border-b border-fb-line px-4 py-3">
                  <p className="text-sm font-semibold text-fb-ink">Notifications</p>
                  {count ? (
                    <button
                      type="button"
                      className="text-[11px] font-semibold text-fb-pink"
                      onClick={() => markSeen(unseen.map((item) => item.id))}
                    >
                      Mark all read
                    </button>
                  ) : null}
                </div>
                <div className="max-h-[360px] overflow-y-auto">
                  {items.length ? (
                    items.slice(0, 20).map((item) => {
                      const isNew = unseen.some((entry) => entry.id === item.id);
                      return (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={() => {
                            markSeen([item.id]);
                            setOpen(false);
                          }}
                          className={`block border-b border-fb-line px-4 py-3 last:border-b-0 hover:bg-fb-pink-mist/50 ${
                            isNew ? "bg-fb-pink-mist/40" : ""
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            {isNew ? (
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef4444]" />
                            ) : null}
                            <div className="min-w-0 flex-1">
                              <p className="text-[13px] font-semibold text-fb-ink">
                                {item.title}
                              </p>
                              {item.detail ? (
                                <p className="mt-0.5 text-[12px] text-fb-mute">
                                  {item.detail}
                                </p>
                              ) : null}
                              <p className="mt-1 text-[11px] text-fb-pink">
                                {timeAgo(item.createdAt)}
                              </p>
                            </div>
                          </div>
                        </Link>
                      );
                    })
                  ) : (
                    <p className="px-4 py-8 text-center text-sm text-fb-mute">
                      No notifications yet
                    </p>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          <UserMenu name={user.name} email={user.email} />
        </div>
      </div>
    </header>
  );
}
