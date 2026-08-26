"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  fetchContactMessages,
  sendContactReply,
  type AdminContactMessage,
} from "@/app/lib/api";

type StatusTab = "All" | "New" | "Replied";

const statusBadge: Record<AdminContactMessage["status"], string> = {
  New: "bg-orange-50 text-orange-700",
  Replied: "bg-emerald-50 text-emerald-700",
};

function formatWhen(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MessagesPage() {
  const [items, setItems] = useState<AdminContactMessage[]>([]);
  const [tab, setTab] = useState<StatusTab>("All");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  }

  async function load() {
    const body = await fetchContactMessages();
    setItems(body.items || []);
    setLoading(false);
  }

  useEffect(() => {
    let cancelled = false;

    function refresh() {
      fetchContactMessages()
        .then((body) => {
          if (cancelled) return;
          setItems(body.items || []);
          setLoading(false);
        })
        .catch(() => {
          if (!cancelled) setLoading(false);
        });
    }

    refresh();
    const timer = window.setInterval(refresh, 20000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  const selected = items.find((item) => item.id === selectedId) ?? null;

  useEffect(() => {
    if (!selected) {
      setReply("");
      setError("");
      return;
    }
    setReply(selected.reply || "");
    setError("");
  }, [selected?.id, selected?.reply]);

  const counts = useMemo(
    () => ({
      All: items.length,
      New: items.filter((item) => item.status === "New").length,
      Replied: items.filter((item) => item.status === "Replied").length,
    }),
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchTab = tab === "All" || item.status === tab;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subjectLabel.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q);
      return matchTab && matchQuery;
    });
  }, [items, tab, query]);

  async function onSend() {
    if (!selected) return;
    const text = reply.trim();
    if (!text) {
      setError("Write a reply first");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const body = await sendContactReply(selected.id, text);
      if (body.item) {
        setItems((current) =>
          current.map((item) => (item.id === body.item.id ? body.item : item)),
        );
      } else {
        await load();
      }
      showToast("Reply sent from noreply@femalebazaar.com");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send reply");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="relative bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div>
        <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
          Messages
        </h1>
        <p className="mt-2 text-[13px] text-fb-mute">
          <Link href="/" className="hover:text-fb-ink">
            Dashboard
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-fb-ink">Contact form</span>
        </p>
      </div>

      <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-3">
        {[
          { title: "Total messages", value: String(counts.All), note: "From Contact Us" },
          { title: "New", value: String(counts.New), note: "Need a reply" },
          { title: "Replied", value: String(counts.Replied), note: "Sent from noreply" },
        ].map((stat) => (
          <article key={stat.title} className="rounded-[10px] border border-fb-line px-4 py-4">
            <p className="text-[13px] text-fb-mute">{stat.title}</p>
            <p className="mt-2 text-[26px] leading-none font-bold text-fb-ink">{stat.value}</p>
            <p className="mt-2 text-[11px] text-fb-mute">{stat.note}</p>
          </article>
        ))}
      </section>

      <div className="mt-5 flex gap-1 overflow-x-auto border-b border-fb-line">
        {(["All", "New", "Replied"] as StatusTab[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`shrink-0 border-b-2 px-3 py-2.5 text-[13px] font-medium ${
              tab === item
                ? "border-fb-pink text-fb-pink"
                : "border-transparent text-fb-mute hover:text-fb-ink"
            }`}
          >
            {item}
            <span className="ml-1.5 text-[11px] text-fb-mute">{counts[item]}</span>
          </button>
        ))}
      </div>

      <section className="mt-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, or message..."
          className="h-10 w-full max-w-md rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
        />
      </section>

      <section className="mt-5 hidden overflow-hidden rounded-[10px] border border-fb-line lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-[13px]">
            <thead className="border-b border-fb-line text-[11px] tracking-wide text-fb-mute uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Sender</th>
                <th className="px-3 py-3 font-semibold">Subject</th>
                <th className="px-3 py-3 font-semibold">Message</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 font-semibold">Received</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-[13px] text-fb-mute">
                    Loading messages...
                  </td>
                </tr>
              ) : filtered.length ? (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`cursor-pointer border-b border-fb-line last:border-b-0 ${
                      selectedId === item.id ? "bg-[#fef2f4]" : "hover:bg-[#fafafa]"
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fce4ec] text-[11px] font-bold text-fb-pink">
                          {item.name.slice(0, 1).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-medium text-fb-ink">{item.name}</p>
                          <p className="text-[12px] text-fb-mute">{item.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 font-medium text-fb-ink">{item.subjectLabel}</td>
                    <td className="px-3 py-3.5">
                      <p className="line-clamp-2 max-w-[280px] text-[12px] text-fb-mute">
                        {item.message}
                      </p>
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusBadge[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-[12px] text-fb-mute">
                      {formatWhen(item.createdAt)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-[13px] text-fb-mute">
                    No contact messages yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-4 space-y-3 lg:hidden">
        {filtered.map((item) => (
          <article
            key={item.id}
            onClick={() => setSelectedId(item.id)}
            className="rounded-[10px] border border-fb-line p-4"
          >
            <div className="flex justify-between gap-2">
              <p className="font-semibold text-fb-ink">{item.name}</p>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusBadge[item.status]}`}
              >
                {item.status}
              </span>
            </div>
            <p className="mt-1 text-[12px] text-fb-mute">{item.email}</p>
            <p className="mt-1 text-[13px] font-medium text-fb-ink">{item.subjectLabel}</p>
            <p className="mt-1 line-clamp-2 text-[12px] text-fb-mute">{item.message}</p>
          </article>
        ))}
      </section>

      {selected ? (
        <>
          <button
            type="button"
            aria-label="Close message details"
            onClick={() => setSelectedId(null)}
            className="fixed inset-0 z-40 bg-black/20 lg:hidden"
          />
          <aside className="fixed top-0 right-0 z-50 flex h-full w-full max-w-[420px] flex-col border-l border-[#f3d7e1] bg-white">
            <div className="flex items-center justify-between border-b border-fb-line px-5 py-4">
              <div>
                <p className="text-[11px] font-bold tracking-[0.14em] text-fb-pink uppercase">
                  Contact message
                </p>
                <h2 className="mt-1 text-lg font-bold text-fb-ink">{selected.name}</h2>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} className="text-fb-mute">
                ✕
              </button>
            </div>
            <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-4">
              <dl className="space-y-3 text-[13px]">
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
                    Email
                  </dt>
                  <dd className="mt-0.5 text-fb-ink">{selected.email}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
                    Subject
                  </dt>
                  <dd className="mt-0.5 text-fb-ink">{selected.subjectLabel}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
                    Received
                  </dt>
                  <dd className="mt-0.5 text-fb-ink">{formatWhen(selected.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
                    Their message
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap rounded-lg bg-[#fafafa] px-3 py-3 text-fb-ink">
                    {selected.message}
                  </dd>
                </div>
              </dl>

              <label className="mt-5 block">
                <span className="text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
                  Reply from noreply@femalebazaar.com
                </span>
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  rows={7}
                  placeholder="Write your reply..."
                  className="mt-1.5 w-full resize-y rounded-lg border border-fb-line px-3 py-2 text-[13px] outline-none focus:border-fb-pink"
                />
              </label>
              {selected.repliedAt ? (
                <p className="mt-2 text-[12px] text-fb-mute">
                  Last sent {formatWhen(selected.repliedAt)}
                </p>
              ) : null}
              {error ? <p className="mt-2 text-[13px] text-rose-600">{error}</p> : null}
            </div>
            <div className="border-t border-fb-line px-5 py-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => void onSend()}
                className="admin-btn w-full justify-center disabled:opacity-60"
              >
                {saving ? "Sending..." : "Send email"}
              </button>
            </div>
          </aside>
        </>
      ) : null}

      {toast ? (
        <p className="fixed right-5 bottom-5 z-50 rounded-lg bg-fb-ink px-4 py-2 text-[13px] text-white">
          {toast}
        </p>
      ) : null}
    </main>
  );
}
