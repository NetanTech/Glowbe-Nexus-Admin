"use client";

import { useEffect, useMemo, useState } from "react";
import { AttentionEyeIcon } from "@/app/(dashboard)/dashboard/components/attention-icons";
import { fetchAdminTickets, type AdminTicket } from "@/lib/admin-support-api";
import {
  PRIORITY_FLAG,
  PRIORITY_STYLES,
  TICKET_STATUS_TABS,
  type TicketStatus,
} from "./support-data";
import TicketDrawer from "./TicketDrawer";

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
  const [tickets, setTickets] = useState<AdminTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState("");
  const [statusTab, setStatusTab] = useState<TicketStatus>("Open");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Category: All");
  const [priority, setPriority] = useState("Priority: All");
  const [assignee, setAssignee] = useState("Assignee: All");

  useEffect(() => {
    let cancelled = false;
    fetchAdminTickets()
      .then((rows) => {
        if (!cancelled) setTickets(rows);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load tickets");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(() => {
    const tally = Object.fromEntries(TICKET_STATUS_TABS.map((tab) => [tab.key, 0])) as Record<TicketStatus, number>;
    for (const ticket of tickets) tally[ticket.status] += 1;
    return tally;
  }, [tickets]);

  const assigneeOptions = useMemo(() => {
    const names = new Set(tickets.map((ticket) => ticket.assignee).filter((name) => name && name !== "Unassigned"));
    return ["Assignee: All", "Assignee: Unassigned", ...Array.from(names).map((name) => `Assignee: ${name}`)];
  }, [tickets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tickets.filter((item) => {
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
  }, [tickets, statusTab, query, category, priority, assignee]);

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
                {counts[item.key]}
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
            ...assigneeOptions.filter((option) => option !== "Assignee: All"),
          ]}
          onChange={setAssignee}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E7E7E7] bg-white">
        {error ? <p className="text-[13px] text-red-600">{error}</p> : null}
        {loading ? <p className="px-5 py-6 text-[14px] text-[#6C6C6C]">Loading tickets…</p> : null}
        <div className="overflow-x-auto">
          <table className="min-w-[1100px] w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#F9F9F9] text-[14px] font-medium tracking-[-0.28px] text-[#6C6C6C]">
                <th className="px-5 py-3 font-medium">Ticket</th>
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Priority</th>
                <th className="px-5 py-3 font-medium">Assignee</th>
                <th className="px-5 py-3 font-medium">Last update</th>
                <th className="px-5 py-3 font-medium">
                  <span className="sr-only">View</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-[#E7E7E7] bg-white hover:bg-[#F9FAFB]"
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
                  <td className="px-5 py-3.5 whitespace-nowrap font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                    {item.lastUpdate}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      aria-label={`View ${item.ticketId}`}
                      onClick={() => setOpenId(item.id)}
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
                    colSpan={7}
                    className="px-5 py-10 text-center font-dm text-[14px] text-[#6C6C6C]"
                  >
                    No tickets match these filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E7E7E7] px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-dm text-[13px] text-[#6C6C6C]">
            {filtered.length === 0
              ? `Showing 0 of ${counts[statusTab]} ${tabMeta.noun}`
              : `Showing 1–${filtered.length} of ${counts[statusTab]} ${tabMeta.noun}`}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="inline-flex h-9 items-center rounded-lg border border-[#D0D5DD] px-3 text-[13px] font-medium text-[#344054] hover:bg-[#F9FAFB]"
            >
              Previous
            </button>
            <button
              type="button"
              className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg bg-[#17253B] px-2.5 text-[13px] font-medium text-white"
            >
              1
            </button>
            <button
              type="button"
              className="inline-flex h-9 items-center rounded-lg border border-[#D0D5DD] px-3 text-[13px] font-medium text-[#344054] hover:bg-[#F9FAFB]"
            >
              Next
            </button>
          </div>
        </div>
      </div>
      {openId ? (
        <TicketDrawer
          ticketId={openId}
          onClose={() => setOpenId("")}
          onUpdated={(ticket) => {
            setTickets((list) => list.map((item) => (item.id === ticket.id ? { ...item, ...ticket } : item)));
          }}
        />
      ) : null}
    </div>
  );
}
