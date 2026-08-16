"use client";

import { useEffect, useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { NotificationsProvider } from "./NotificationsProvider";

type DashboardShellProps = {
  children: React.ReactNode;
  user: {
    name: string;
    email: string;
  };
};

export default function DashboardShell({
  children,
  user,
}: DashboardShellProps) {
  const [open, setOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      if (mq.matches) setOpen(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  function toggleMenu() {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      setDesktopOpen((v) => !v);
    } else {
      setOpen((v) => !v);
    }
  }

  return (
    <NotificationsProvider>
      <div className="min-h-full bg-fb-cream">
        <div className={`${desktopOpen ? "lg:block" : "lg:hidden"}`}>
          <Sidebar open={open} onClose={() => setOpen(false)} />
        </div>
        <div
          className={`flex min-h-full min-w-0 flex-col ${
            desktopOpen ? "lg:pl-[250px]" : ""
          }`}
        >
          <Header onMenuClick={toggleMenu} user={user} />
          <div className="flex-1">{children}</div>
        </div>
      </div>
    </NotificationsProvider>
  );
}
