"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { discountLabel, type Coupon } from "@/app/data/coupons";
import { fetchCoupons, type AdminCoupon } from "@/app/lib/api";

const statusBadge = {
  Active: "bg-emerald-50 text-emerald-700",
  Scheduled: "bg-orange-50 text-orange-700",
  Expired: "bg-red-50 text-red-600",
  Inactive: "bg-gray-100 text-gray-600",
  Used: "bg-sky-50 text-sky-700",
};

export default function CouponUsagePage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
    fetchCoupons()
      .then(({ items }) =>
        setCoupons(
          items.map((item: AdminCoupon) => ({
            id: item.id,
            code: item.code,
            name: item.eventName || item.name,
            description: item.description,
            type: item.type,
            value: item.value,
            appliesTo: item.appliesTo,
            usageLimit: item.usageLimit,
            used: item.used,
            perCustomer: item.perCustomer,
            eligibility: item.eligibility,
            customers: item.customers || [],
            status: item.status as Coupon["status"],
            startDate: item.startDate,
            endDate: item.endDate,
            active: item.active,
          })),
        ),
      )
      .catch(() => undefined);
  }, []);

  const totalUsed = coupons.reduce((sum, coupon) => sum + coupon.used, 0);
  const sorted = [...coupons].sort((a, b) => b.used - a.used);
  const maxUsed = Math.max(...sorted.map((coupon) => coupon.used), 1);

  return (
    <main className="bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Coupon Usage Report
          </h1>
          <p className="mt-2 text-[13px] text-fb-mute">
            <Link href="/" className="hover:text-fb-ink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <Link href="/coupons" className="hover:text-fb-ink">
              Coupons
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">Usage Report</span>
          </p>
        </div>
        <Link href="/coupons" className="admin-btn">
          Back to coupons
        </Link>
      </div>

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <article className="rounded-[10px] border border-fb-line px-4 py-4">
          <p className="text-[13px] text-fb-mute">Total redemptions</p>
          <p className="mt-2 text-[26px] font-bold text-fb-ink">{totalUsed}</p>
        </article>
        <article className="rounded-[10px] border border-fb-line px-4 py-4">
          <p className="text-[13px] text-fb-mute">Coupons tracked</p>
          <p className="mt-2 text-[26px] font-bold text-fb-ink">{coupons.length}</p>
        </article>
        <article className="rounded-[10px] border border-fb-line px-4 py-4">
          <p className="text-[13px] text-fb-mute">Top coupon</p>
          <p className="mt-2 text-[20px] font-bold text-fb-pink">{sorted[0]?.code}</p>
        </article>
      </section>

      <section className="mt-5 overflow-hidden rounded-[10px] border border-fb-line">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="border-b border-fb-line text-[11px] tracking-wide text-fb-mute uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Code</th>
                <th className="px-3 py-3 font-semibold">Name</th>
                <th className="px-3 py-3 font-semibold">Discount</th>
                <th className="px-3 py-3 font-semibold">Used</th>
                <th className="px-3 py-3 font-semibold">Limit</th>
                <th className="px-3 py-3 font-semibold">Usage</th>
                <th className="px-3 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((coupon) => {
                const width = Math.round((coupon.used / maxUsed) * 100);
                return (
                  <tr key={coupon.id} className="border-b border-fb-line last:border-b-0">
                    <td className="px-4 py-3.5 font-bold text-fb-pink">{coupon.code}</td>
                    <td className="px-3 py-3.5">{coupon.name}</td>
                    <td className="px-3 py-3.5">{discountLabel(coupon)}</td>
                    <td className="px-3 py-3.5 font-semibold">{coupon.used}</td>
                    <td className="px-3 py-3.5 text-fb-mute">{coupon.usageLimit ?? "Unlimited"}</td>
                    <td className="px-3 py-3.5">
                      <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#f3f4f6]">
                        <div
                          className="h-full rounded-full bg-fb-pink"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusBadge[coupon.status]}`}
                      >
                        {coupon.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
