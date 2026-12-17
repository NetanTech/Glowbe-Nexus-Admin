"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AttentionEyeIcon } from "@/app/(dashboard)/dashboard/components/attention-icons";
import AdminPagination from "@/components/dashboard/AdminPagination";
import {
  ANNOUNCEMENTS,
  ANNOUNCEMENT_TABS,
  type AnnouncementStatus,
} from "./support-data";

export default function AnnouncementsPanel() {
  const router = useRouter();
  const [statusTab, setStatusTab] = useState<AnnouncementStatus>("Sent");

  const filtered = useMemo(
    () => ANNOUNCEMENTS.filter((item) => item.status === statusTab),
    [statusTab],
  );

  const tabMeta = ANNOUNCEMENT_TABS.find((t) => t.key === statusTab) ?? ANNOUNCEMENT_TABS[0];

  const openAnnouncement = (id: string) => {
    router.push(`/support/announcements/new?id=${id}`);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#E7E7E7] bg-white">
      <div className="border-b border-[#E7E7E7] bg-[#F9F9F9] px-3 py-2">
        <div className="inline-flex max-w-full flex-wrap items-center gap-1">
          {ANNOUNCEMENT_TABS.map((item) => {
            const active = statusTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setStatusTab(item.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[14px] tracking-[-0.28px] transition ${
                  active
                    ? "bg-white font-semibold text-black shadow-[0px_1.5px_4px_-1px_rgba(16,25,40,0.07)]"
                    : "font-medium text-[#6C6C6C] hover:text-[#242424]"
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-1.5 py-px text-[12px] font-medium tracking-[-0.24px] ${
                    active ? "bg-[#EAECF0] text-[#2A446B]" : "bg-[#F2F4F7] text-[#6C6C6C]"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[1000px] w-full border-collapse text-left">
          <thead>
            <tr className="bg-white text-[14px] font-medium tracking-[-0.28px] text-[#6C6C6C]">
              <th className="px-5 py-3 font-medium">Announcement</th>
              <th className="px-5 py-3 font-medium">Audience</th>
              <th className="px-5 py-3 font-medium">Channels</th>
              <th className="px-5 py-3 font-medium">Sent</th>
              <th className="px-5 py-3 font-medium">Engagement</th>
              <th className="w-10 px-3 py-3 font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr
                key={item.id}
                onDoubleClick={() => openAnnouncement(item.id)}
                className="cursor-pointer border-t border-[#E7E7E7] bg-white hover:bg-[#F9FAFB]"
              >
                <td className="px-5 py-3.5 font-dm text-[14px] font-medium tracking-[-0.28px] text-black">
                  {item.title}
                </td>
                <td className="px-5 py-3.5 font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                  {item.audience}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.channels.map((channel) => (
                      <span
                        key={channel}
                        className="inline-flex rounded-full bg-[#F9F9F9] px-2.5 py-0.5 text-[12px] font-medium tracking-[-0.24px] text-[#344054]"
                      >
                        {channel}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                  {item.timing}
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                  {item.engagement}
                </td>
                <td className="px-3 py-3.5 pr-5">
                  <button
                    type="button"
                    aria-label={`View ${item.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      openAnnouncement(item.id);
                    }}
                    className="inline-flex items-center justify-center text-[#667085] hover:opacity-70"
                  >
                    <AttentionEyeIcon />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-10 text-center font-dm text-[14px] text-[#6C6C6C]"
                >
                  No announcements in this tab.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <AdminPagination
        summary={
          filtered.length === 0
            ? `Showing 0 of ${tabMeta.count} ${tabMeta.noun}`
            : `Showing 1–${filtered.length} of ${tabMeta.count} ${tabMeta.noun}`
        }
      />
    </div>
  );
}
