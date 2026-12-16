"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AttentionEyeIcon } from "@/app/(dashboard)/dashboard/components/attention-icons";
import AdminPagination from "@/components/dashboard/AdminPagination";
import {
  PRIORITY_FLAG,
  PRIORITY_STYLES,
  SUPPORT_TICKETS,
  TICKET_STATUS_TABS,
  ticketPath,
  type TicketStatus,
} from "./support-data";

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="m6 9 6 6 6-6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FlagIcon({ color }: { color: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M2.5 10.5V1.5h.01M2.5 2h6.2L7.4 4.25 8.7 6.5H2.5"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative inline-flex h-10 min-w-[120px] items-center">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full appearance-none rounded-[10px] border border-[#E7E7E7] bg-white py-2 pl-3 pr-8 text-[13px] font-medium text-[#344054] outline-none focus:border-[#2A446B] focus:ring-2 focus:ring-[#2A446B]/15"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-[#667085]">
        <ChevronIcon />
      </span>
    </label>
  );
}

export default function TicketsPanel() {
  const router = useRouter();
  const [statusTab, setStatusTab] = useState<TicketStatus>("Open");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Category: All");
  const [priority, setPriority] = useState("Priority: All");
  const [assignee, setAssignee] = useState("Assignee: All");

  const openTicket = (id: string) => {
    const ticket = SUPPORT_TICKETS.find((row) => row.id === id);
    if (ticket) router.push(ticketPath(ticket));
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUPPORT_TICKETS.filter((item) => {
      if (item.status !== statusTab) return false;
      if (category !== "Category: All" && `Category: ${item.category}` !== category) {
        return false;
      }
      if (priority !== "Priority: All" && `Priority: ${item.priority}` !== priority) {
        return false;
      }
      if (assignee !== "Assignee: All" && `Assignee: ${item.assignee}` !== assignee) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.ticketId.toLowerCase().includes(q) ||
        item.userName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.assignee.toLowerCase().includes(q)
      );
    });
  }, [statusTab, query, category, priority, assignee]);

  const tabMeta = TICKET_STATUS_TABS.find((t) => t.key === statusTab) ?? TICKET_STATUS_TABS[0];

  return (
    <div className="space-y-4">
      <div className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full bg-[#F9F9F9] p-1">
        {TICKET_STATUS_TABS.map((item) => {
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
                  active ? "bg-[#EAECF0] text-[#2A446B]" : "bg-[#F9F9F9] text-[#6C6C6C]"
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex h-10 w-full max-w-[300px] items-center gap-2 rounded-[10px] border border-[#E7E7E7] bg-white px-3.5 text-[#98A2B3] sm:w-[300px]">
          <SearchIcon />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tickets"
            className="min-w-0 flex-1 bg-transparent text-[13px] text-[#101828] outline-none placeholder:text-[#98A2B3]"
          />
        </label>
        <FilterSelect
          label="Category"
          value={category}
          options={[
            "Category: All",
            "Category: Withdrawals",
            "Category: Courses",
            "Category: Verification",
            "Category: Investments",
            "Category: Mentorship",
            "Category: Deposits",
            "Category: Payments",
            "Category: Billing",
            "Category: Account",
          ]}
          onChange={setCategory}
        />
        <FilterSelect
          label="Priority"
          value={priority}
          options={["Priority: All", "Priority: High", "Priority: Normal", "Priority: Low"]}
          onChange={setPriority}
        />
        <FilterSelect
          label="Assignee"
          value={assignee}
          options={[
            "Assignee: All",
            "Assignee: Unassigned",
            "Assignee: Amaka O.",
            "Assignee: Chidi E.",
          ]}
          onChange={setAssignee}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E7E7E7] bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-[1000px] w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#F9F9F9] text-[14px] font-medium tracking-[-0.28px] text-[#6C6C6C]">
                <th className="px-5 py-3 font-medium">Ticket</th>
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Priority</th>
                <th className="px-5 py-3 font-medium">Assignee</th>
                <th className="px-5 py-3 font-medium">Last update</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  onDoubleClick={() => openTicket(item.id)}
                  className="cursor-pointer border-t border-[#E7E7E7] bg-white hover:bg-[#F9FAFB]"
                >
                  <td className="px-5 py-3.5">
                    <p className="font-dm text-[14px] font-medium tracking-[-0.28px] text-black">
                      {item.title}
                    </p>
                    <p className="mt-0.5 font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
                      {item.ticketId}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex size-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white"
                        style={{ backgroundColor: item.avatarColor }}
                      >
                        {item.initials}
                      </span>
                      <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                        {item.userName}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex rounded-full bg-[#F9F9F9] px-2.5 py-0.5 text-[12px] font-medium tracking-[-0.24px] text-[#344054]">
                      {item.category}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium tracking-[-0.24px] ${PRIORITY_STYLES[item.priority]}`}
                    >
                      <FlagIcon color={PRIORITY_FLAG[item.priority]} />
                      {item.priority}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                    {item.assignee}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="inline-flex items-center gap-2 whitespace-nowrap">
                      <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                        {item.lastUpdate}
                      </span>
                      <button
                        type="button"
                        aria-label={`View ${item.ticketId}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          openTicket(item.id);
                        }}
                        className="inline-flex items-center justify-center text-[#667085] hover:opacity-70"
                      >
                        <AttentionEyeIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center font-dm text-[14px] text-[#6C6C6C]"
                  >
                    No tickets match these filters.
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
    </div>
  );
}
