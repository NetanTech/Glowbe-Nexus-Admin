"use client";

import { useMemo, useState } from "react";
import { AttentionEyeIcon } from "@/app/(dashboard)/dashboard/components/attention-icons";
import AdminPagination from "@/components/dashboard/AdminPagination";
import ActivityEntryDrawer from "./ActivityEntryDrawer";
import { ACTIVITY_LOG, type ActivityEntry } from "./settings-data";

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

function FilterSelect({
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={`relative inline-flex h-10 items-center ${className}`}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full appearance-none rounded-lg border border-[#D0D5DD] bg-white py-2 pl-3 pr-8 text-[13px] font-medium text-[#344054] outline-none focus:border-[#2A446B]"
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

export default function ActivityLogPanel() {
  const [query, setQuery] = useState("");
  const [actor, setActor] = useState("Actor: All");
  const [action, setAction] = useState("Action: All");
  const [target, setTarget] = useState("Target: All");
  const [date, setDate] = useState("Date: Today");
  const [selected, setSelected] = useState<ActivityEntry | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ACTIVITY_LOG.filter((item) => {
      if (actor !== "Actor: All" && !actor.includes(item.actorName)) return false;
      if (action !== "Action: All" && !action.includes(item.action)) return false;
      if (target !== "Target: All") {
        const kind = target.replace("Target: ", "").toLowerCase();
        if (!item.targetDetail.toLowerCase().includes(kind)) return false;
      }
      if (!q) return true;
      return (
        item.actorName.toLowerCase().includes(q) ||
        item.action.toLowerCase().includes(q) ||
        item.target.toLowerCase().includes(q) ||
        item.ip.includes(q)
      );
    });
  }, [action, actor, query, target]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-10 w-full max-w-[300px] items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-3 text-[#98A2B3]">
          <SearchIcon />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search actions, actors, targets"
            className="min-w-0 flex-1 bg-transparent text-[13px] text-[#101828] outline-none placeholder:text-[#98A2B3]"
          />
        </label>
        <FilterSelect
          label="Actor"
          value={actor}
          options={[
            "Actor: All",
            "Actor: Amaka Okafor",
            "Actor: Tolu Bakare",
            "Actor: Chidi Eze",
            "Actor: Dr Takit Ayodeji",
          ]}
          onChange={setActor}
          className="min-w-[146px]"
        />
        <FilterSelect
          label="Action"
          value={action}
          options={[
            "Action: All",
            "Action: withdrawal.approve",
            "Action: catalogue.update_access_url",
            "Action: kyc.override_approve",
            "Action: ticket.reply",
            "Action: wallet.manual_credit",
            "Action: plan.update",
            "Action: user.freeze",
          ]}
          onChange={setAction}
          className="min-w-[119px]"
        />
        <FilterSelect
          label="Target"
          value={target}
          options={[
            "Target: All",
            "Target: withdrawal",
            "Target: course",
            "Target: kyc",
            "Target: ticket",
            "Target: wallet",
            "Target: plan",
            "Target: user",
          ]}
          onChange={setTarget}
          className="min-w-[117px]"
        />
        <FilterSelect
          label="Date"
          value={date}
          options={["Date: Today", "Date: Last 7 days", "Date: Last 30 days", "Date: Any time"]}
          onChange={setDate}
          className="min-w-[130px]"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E7E7E7] bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-[1000px] w-full border-collapse text-left">
            <thead>
              <tr className="text-[14px] font-medium tracking-[-0.28px] text-[#6C6C6C]">
                <th className="px-5 py-3 font-medium">Time</th>
                <th className="px-5 py-3 font-medium">Actor</th>
                <th className="px-5 py-3 font-medium">Action</th>
                <th className="px-5 py-3 font-medium">Target</th>
                <th className="px-5 py-3 font-medium">IP address</th>
                <th className="w-12 px-5 py-3 font-medium">
                  <span className="sr-only">View</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  onDoubleClick={() => setSelected(item)}
                  className="cursor-pointer border-t border-[#E7E7E7] bg-white hover:bg-[#F9FAFB]"
                >
                  <td className="px-5 py-3.5 whitespace-nowrap font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                    {item.time}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white"
                        style={{ backgroundColor: item.actorColor }}
                      >
                        {item.actorInitials}
                      </span>
                      <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                        {item.actorName}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex rounded-md bg-[#F9F9F9] px-2 py-0.5 font-dm text-[12px] tracking-[-0.24px] text-[#344054]">
                      {item.action}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                    {item.target}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                    {item.ip}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      aria-label={`View ${item.logId}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(item);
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
                    No activity matches these filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <AdminPagination
          summary={
            filtered.length === 0
              ? "Showing 0 of 1,248 entries"
              : `Showing 1–${filtered.length} of 1,248 entries`
          }
        />
      </div>

      {selected ? (
        <ActivityEntryDrawer entry={selected} onClose={() => setSelected(null)} />
      ) : null}
    </div>
  );
}
