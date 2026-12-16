"use client";

import { useEffect, useState } from "react";
import { fetchDashboardOverview } from "@/lib/admin-users-api";
import { KPIS } from "./dashboard-data";
import { KPI_ICONS } from "./kpi-icons";

function money(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export default function KpiGrid() {
  const [items, setItems] = useState(KPIS);

  useEffect(() => {
    let cancelled = false;
    fetchDashboardOverview()
      .then((data) => {
        if (cancelled) return;
        setItems([
          {
            label: "Users",
            value: String(data.kpis.users),
            trend: `${data.kpis.activeUsers} active`,
            trendNote: `· ${data.kpis.frozenUsers} frozen`,
            icon: "people-group",
          },
          {
            label: "Active investments",
            value: String(data.kpis.activeInvestments),
            trend: money(data.kpis.investmentPrincipalUsd),
            trendNote: "USD principal",
            icon: "strongbox",
          },
          {
            label: "Course purchases",
            value: String(data.kpis.coursePurchases),
            trend: "Academy",
            trendNote: "all-time",
            icon: "receipt",
          },
          {
            label: "FX rate",
            value: `₦${data.usdNgnRate.toLocaleString()}`,
            trend: "1 USD",
            trendNote: "from env",
            icon: "money-receive",
          },
        ]);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((kpi) => {
        const Icon = KPI_ICONS[kpi.icon] || KPI_ICONS[KPIS[0].icon];
        return (
          <article
            key={kpi.label}
            className="rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#344054]">
                <Icon />
              </span>
              <p className="text-[13px] font-medium text-[#667085]">{kpi.label}</p>
            </div>

            <p className="mt-3 text-[22px] font-semibold tracking-tight text-[#101828]">{kpi.value}</p>

            <p className="mt-2 text-[12px] leading-[18px]">
              <span className="font-medium text-[#027A48]">{kpi.trend}</span>
              {kpi.trendNote ? <span className="text-[#98A2B3]"> {kpi.trendNote}</span> : null}
            </p>
          </article>
        );
      })}
    </div>
  );
}
