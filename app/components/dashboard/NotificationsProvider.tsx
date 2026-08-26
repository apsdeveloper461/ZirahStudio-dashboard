"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import {
  fetchAdminNotifications,
  type AdminNotification,
} from "@/app/lib/api";

const SEEN_KEY = "fb-admin-seen-notifications";

type Counts = {
  orders: number;
  customers: number;
  users: number;
  coupons: number;
  reviews: number;
  messages: number;
};

type NotificationsContextValue = {
  items: AdminNotification[];
  unseen: AdminNotification[];
  counts: Counts;
  markSeen: (ids: string[]) => void;
  markType: (type: AdminNotification["type"]) => void;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(
  null,
);

function readSeen(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SEEN_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function writeSeen(ids: string[]) {
  window.localStorage.setItem(
    SEEN_KEY,
    JSON.stringify([...new Set(ids)].slice(-400)),
  );
}

const emptyCounts: Counts = {
  orders: 0,
  customers: 0,
  users: 0,
  coupons: 0,
  reviews: 0,
  messages: 0,
};

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [items, setItems] = useState<AdminNotification[]>([]);
  const [seen, setSeen] = useState<string[]>([]);

  useEffect(() => {
    setSeen(readSeen());
  }, []);

  const load = useCallback(() => {
    fetchAdminNotifications()
      .then((body) => {
        const list = body.items || [];
        setItems(list);
        if (!window.localStorage.getItem(SEEN_KEY)) {
          const cutoff = Date.now() - 24 * 60 * 60 * 1000;
          const oldIds = list
            .filter((item) => new Date(item.createdAt).getTime() < cutoff)
            .map((item) => item.id);
          writeSeen(oldIds);
          setSeen(oldIds);
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 20000);
    return () => window.clearInterval(timer);
  }, [load]);

  const markSeen = useCallback((ids: string[]) => {
    setSeen((current) => {
      const next = [...new Set([...current, ...ids])];
      writeSeen(next);
      return next;
    });
  }, []);

  const markType = useCallback(
    (type: AdminNotification["type"]) => {
      markSeen(items.filter((item) => item.type === type).map((item) => item.id));
    },
    [items, markSeen],
  );

  useEffect(() => {
    if (pathname.startsWith("/orders")) markType("order");
    else if (pathname.startsWith("/customers")) {
      markType("customer");
      markType("user");
    } else if (pathname.startsWith("/coupons")) markType("coupon");
    else if (pathname.startsWith("/reviews")) markType("review");
    else if (pathname.startsWith("/messages")) markType("contact");
  }, [pathname, items, markType]);

  const unseen = useMemo(
    () => items.filter((item) => !seen.includes(item.id)),
    [items, seen],
  );

  const counts = useMemo(() => {
    const next = { ...emptyCounts };
    for (const item of unseen) {
      if (item.type === "order") next.orders += 1;
      if (item.type === "customer") next.customers += 1;
      if (item.type === "user") next.users += 1;
      if (item.type === "coupon") next.coupons += 1;
      if (item.type === "review") next.reviews += 1;
      if (item.type === "contact") next.messages += 1;
    }
    return next;
  }, [unseen]);

  const value = useMemo(
    () => ({ items, unseen, counts, markSeen, markType }),
    [items, unseen, counts, markSeen, markType],
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const value = useContext(NotificationsContext);
  if (!value) {
    return {
      items: [] as AdminNotification[],
      unseen: [] as AdminNotification[],
      counts: emptyCounts,
      markSeen: (_ids: string[]) => undefined,
      markType: (_type: AdminNotification["type"]) => undefined,
    };
  }
  return value;
}

export function timeAgo(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.max(0, Math.floor(diff / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function badgeLabel(count: number) {
  if (count <= 0) return "";
  return count > 99 ? "99+" : String(count);
}
