"use client";

import Link from "next/link";
import { useState } from "react";
import { PAKISTAN, PROVINCES } from "@/app/data/customers";

export default function AddCustomerPage() {
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [province, setProvince] = useState("Punjab");
  const [toast, setToast] = useState("");

  function onPhoto(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
    reader.readAsDataURL(file);
  }

  function save() {
    setToast("Customer saved (local preview)");
    window.setTimeout(() => setToast(""), 2200);
  }

  return (
    <main className="bg-fb-cream px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Add Customer
          </h1>
          <p className="mt-2 text-[13px] text-fb-mute">
            <Link href="/" className="hover:text-fb-ink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <Link href="/customers" className="hover:text-fb-ink">
              Customers
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">Add Customer</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/customers" className="admin-btn">
            Cancel
          </Link>
          <button type="button" className="admin-btn admin-btn-primary" onClick={save}>
            Save customer
          </button>
        </div>
      </div>

      <section className="mt-5 grid gap-4 xl:grid-cols-[0.9fr_1.4fr]">
        <article className="admin-card p-5">
          <h2 className="text-[15px] font-semibold text-fb-ink">Photo</h2>
          <div className="mt-4 flex flex-col items-center">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photo}
                alt="Customer"
                className="h-28 w-28 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-28 w-28 items-center justify-center rounded-full bg-[#fce4ec] text-2xl font-bold text-fb-pink">
                {name.slice(0, 1) || "?"}
              </span>
            )}
            <label className="admin-btn mt-4 cursor-pointer">
              Upload photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onPhoto(e.target.files?.[0])}
              />
            </label>
          </div>
        </article>

        <article className="admin-card p-5">
          <h2 className="text-[15px] font-semibold text-fb-ink">Customer details</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-[13px] font-semibold text-fb-ink sm:col-span-2">
              Name <span className="text-fb-pink">*</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink"
              />
            </label>
            <label className="text-[13px] font-semibold text-fb-ink">
              Email <span className="text-fb-pink">*</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink"
              />
            </label>
            <label className="text-[13px] font-semibold text-fb-ink">
              Phone <span className="text-fb-pink">*</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink"
              />
            </label>
            <label className="text-[13px] font-semibold text-fb-ink sm:col-span-2">
              Address
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink"
              />
            </label>
            <label className="text-[13px] font-semibold text-fb-ink">
              City
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink"
              />
            </label>
            <label className="text-[13px] font-semibold text-fb-ink">
              Postal code
              <input
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink"
              />
            </label>
            <label className="text-[13px] font-semibold text-fb-ink">
              Province
              <select
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-fb-line bg-white px-3 font-normal outline-none"
              >
                {PROVINCES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[13px] font-semibold text-fb-ink">
              Country
              <input
                value={PAKISTAN}
                readOnly
                className="mt-1.5 h-10 w-full rounded-lg border border-fb-line bg-[#f9fafb] px-3 font-normal text-fb-mute"
              />
            </label>
          </div>
        </article>
      </section>

      {toast ? (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-fb-ink px-4 py-2 text-[13px] font-medium text-white">
          {toast}
        </div>
      ) : null}
    </main>
  );
}
