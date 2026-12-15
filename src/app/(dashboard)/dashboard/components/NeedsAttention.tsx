"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchDashboardOverview, type DashboardOverview } from "@/lib/admin-users-api";
import { ATTENTION, type AttentionTone } from "./dashboard-data";
import {
  AttentionCrownIcon,
  AttentionMessagesIcon,
  AttentionMoneySendIcon,
  AttentionShieldIcon,
  AttentionTimerIcon,
} from "./attention-icons";

const TONE_BADGE: Record<AttentionTone, string> = {
  warning: "bg-[#FFFAEB] text-[#B54708]",
  danger: "bg-[#FEF3F2] text-[#B42318]",
  neutral: "bg-[#F2F4F7] text-[#344054]",
};

const ICONS = {
  "money-send": AttentionMoneySendIcon,
  shield: AttentionShieldIcon,
  timer: AttentionTimerIcon,
  crown: AttentionCrownIcon,
  messages: AttentionMessagesIcon,
} as const;

export default function NeedsAttention() {
  const [items, setItems] = useState(ATTENTION);
  const [updatedAt, setUpdatedAt] = useState("Loading…");

  useEffect(() => {
    let cancelled = false;
    fetchDashboardOverview()
      .then((data: DashboardOverview) => {
        if (cancelled) return;
        setItems(
          data.attention.map((a) => ({
            id: a.id,
            label: a.label,
            detail: a.detail,
            count: a.count,
            href: a.href,
            tone: a.tone,
            icon: a.icon,
          }))
        );
        setUpdatedAt("Just now");
      })
      .catch(() => {
        if (!cancelled) setUpdatedAt("Using sample data");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[16px] font-semibold text-[#101828]">Needs attention</h2>
        <p className="text-[12px] text-[#98A2B3]">{updatedAt}</p>
      </div>

      <ul className="mt-4 divide-y divide-[#F2F4F7]">
        {items.map((item) => {
          const Icon = ICONS[item.icon] || AttentionShieldIcon;
          return (
            <li key={item.id}>
              <Link
                href={item.href}
                className="flex items-center gap-3 py-3.5 transition hover:bg-[#F9FAFB]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#344054]">
                  <Icon />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-[#101828]">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[12px] text-[#667085]">
                    {item.detail}
                  </span>
                </span>

                <span
                  className={`inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-[12px] font-semibold ${TONE_BADGE[item.tone]}`}
                >
                  {item.count}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
