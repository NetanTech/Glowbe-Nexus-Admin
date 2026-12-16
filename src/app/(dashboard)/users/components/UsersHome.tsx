"use client";

import { useMemo, useState } from "react";
import { AttentionEyeIcon } from "@/app/(dashboard)/dashboard/components/attention-icons";
import { ExportSquareIcon } from "@/app/(dashboard)/dashboard/components/kpi-icons";
import AdminPagination from "@/components/dashboard/AdminPagination";
import CountryFlag from "./CountryFlag";
import KycVerification from "./KycVerification";
import UserDetailModal from "./UserDetailModal";
import {
  KYC_STYLES,
  STATUS_STYLES,
  USERS,
  USER_SEGMENTS,
  walletBalancesLabel,
  type AdminUser,
  type KycStatus,
  type UserSegment,
  type UserStatus,
} from "./users-data";

type PageTab = "all" | "kyc";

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

function Pill({
  label,
  className,
}: {
  label: string;
  className: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium ring-1 ring-inset ${className}`}
    >
      {label}
    </span>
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
        className="h-10 w-full appearance-none rounded-lg border border-[#D0D5DD] bg-white py-2 pl-3 pr-8 text-[13px] font-medium text-[#344054] outline-none focus:border-[#2A446B] focus:ring-2 focus:ring-[#2A446B]/15"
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

function matchesSegment(user: AdminUser, segment: UserSegment) {
  if (segment === "all") return true;
  if (segment === "frozen") return user.status === "Frozen";
  if (segment === "investors") return user.segment === "investor" || user.segment === "both";
  return user.segment === "buyer" || user.segment === "both";
}

export default function UsersHome() {
  const [tab, setTab] = useState<PageTab>("all");
  const [segment, setSegment] = useState<UserSegment>("all");
  const [query, setQuery] = useState("");
  const [kyc, setKyc] = useState("KYC: All");
  const [status, setStatus] = useState("Status: All");
  const [country, setCountry] = useState("Country: All");
  const [joined, setJoined] = useState("Joined: Any time");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return USERS.filter((user) => {
      if (!matchesSegment(user, segment)) return false;
      if (kyc !== "KYC: All" && user.kyc !== (kyc.replace("KYC: ", "") as KycStatus)) {
        return false;
      }
      if (status !== "Status: All" && user.status !== (status.replace("Status: ", "") as UserStatus)) {
        return false;
      }
      if (country !== "Country: All" && user.country !== country.replace("Country: ", "")) {
        return false;
      }
      if (!q) return true;
      return (
        user.name.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        user.id.toLowerCase().includes(q)
      );
    });
  }, [segment, query, kyc, status, country]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-dm text-[24px] font-semibold tracking-[-0.48px] text-black">
            Users
          </h1>
          <p className="mt-1 max-w-[560px] font-dm text-[16px] leading-6 tracking-[-0.32px] text-[#6C6C6C]">
            {tab === "kyc"
              ? "Identity checks run by Dojah. Review only what the provider couldn’t decide."
              : "Every customer account, their verification, wallets and status."}
          </p>
        </div>

        {tab === "kyc" ? (
          <button
            type="button"
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#E7E7E7] bg-white px-3 py-2 text-[14px] font-medium tracking-[-0.28px] text-black hover:bg-[#F9F9F9]"
          >
            <ExportSquareIcon />
            Export CSV
          </button>
        ) : (
          <button
            type="button"
            className="inline-flex h-9 w-[125px] shrink-0 items-center justify-center gap-2.5 rounded-lg bg-[#2A446B] px-3 py-2 text-[13px] font-medium text-white hover:bg-[#243c5e]"
          >
            <ExportSquareIcon />
            Export CSV
          </button>
        )}
      </div>

      <div className="border-b border-[#E7E7E7]">
        <div className="flex items-center gap-7">
          {(
            [
              { key: "all" as const, label: "All users" },
              { key: "kyc" as const, label: "KYC verification" },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`relative px-0.5 pb-3 text-[16px] tracking-[-0.32px] transition ${
                tab === item.key
                  ? "font-semibold text-[#2A446B]"
                  : "font-medium text-[#6C6C6C] hover:text-[#242424]"
              }`}
            >
              {item.label}
              {tab === item.key ? (
                <span className="absolute inset-x-0 -bottom-px h-0.5 bg-[#2A446B]" />
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {tab === "kyc" ? (
        <KycVerification />
      ) : (
        <>
          <div className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full bg-[#F9F9F9] p-1 sm:flex-nowrap">
            {USER_SEGMENTS.map((item) => {
              const active = segment === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSegment(item.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[14px] tracking-[-0.28px] transition ${
                    active
                      ? "bg-white font-semibold text-black shadow-[0px_1.5px_4px_-1px_rgba(16,25,40,0.07)]"
                      : "font-medium text-[#6C6C6C] hover:text-[#242424]"
                  }`}
                >
                  {item.label}
                  <span
                    className={`rounded-full px-1.5 py-px text-[12px] font-medium tracking-[-0.24px] ${
                      active ? "bg-[#F9F9F9] text-[#6C6C6C]" : "bg-[#EAECF0] text-[#2A446B]"
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex h-10 w-full max-w-[280px] items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-3 text-[#98A2B3] sm:w-[280px]">
              <SearchIcon />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, email, phone or user ID"
                className="min-w-0 flex-1 bg-transparent text-[13px] text-[#101828] outline-none placeholder:text-[#98A2B3]"
              />
            </label>

            <FilterSelect
              label="KYC"
              value={kyc}
              options={[
                "KYC: All",
                "KYC: Approved",
                "KYC: Pending",
                "KYC: Rejected",
                "KYC: Not started",
                "KYC: Resubmit",
              ]}
              onChange={setKyc}
            />
            <FilterSelect
              label="Status"
              value={status}
              options={["Status: All", "Status: Active", "Status: Frozen"]}
              onChange={setStatus}
            />
            <FilterSelect
              label="Country"
              value={country}
              options={[
                "Country: All",
                "Country: Nigeria",
                "Country: Ghana",
                "Country: United Kingdom",
                "Country: Portugal",
              ]}
              onChange={setCountry}
            />
            <FilterSelect
              label="Joined"
              value={joined}
              options={[
                "Joined: Any time",
                "Joined: Last 30 days",
                "Joined: Last 90 days",
                "Joined: This year",
              ]}
              onChange={setJoined}
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="overflow-x-auto">
              <table className="min-w-[980px] w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#EAECF0] bg-[#F9FAFB] text-[12px] font-medium text-[#667085]">
                    <th className="px-4 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Country</th>
                    <th className="px-4 py-3 font-medium">KYC</th>
                    <th className="px-4 py-3 font-medium">Wallet balances</th>
                    <th className="px-4 py-3 font-medium">Investments</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user) => (
                    <tr
                      key={user.id}
                      onDoubleClick={() => setSelectedUser(user)}
                      className="cursor-pointer border-b border-[#EAECF0] last:border-b-0 hover:bg-[#F9FAFB]"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white"
                            style={{ backgroundColor: user.avatarColor }}
                          >
                            {user.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-medium tracking-[-0.28px] text-black">
                              {user.name}
                            </p>
                            <p className="mt-0.5 truncate text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2 text-[13px] text-[#344054]">
                          <CountryFlag code={user.countryCode} />
                          {user.country}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Pill label={user.kyc} className={KYC_STYLES[user.kyc]} />
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="whitespace-nowrap text-[14px] tracking-[-0.28px] text-[#242424]">
                          {walletBalancesLabel(user)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="whitespace-nowrap text-[14px] tracking-[-0.28px] text-[#242424]">
                          {user.investmentsCount > 0
                            ? `${user.investmentsCount} · ${user.investmentsValue}`
                            : "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-[#344054]">{user.joined}</td>
                      <td className="px-4 py-3.5">
                        <Pill label={user.status} className={STATUS_STYLES[user.status]} />
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          aria-label={`View ${user.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedUser(user);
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
                        colSpan={8}
                        className="px-4 py-10 text-center text-[14px] text-[#667085]"
                      >
                        No users match these filters.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <AdminPagination
              summary={(() => {
                const current =
                  USER_SEGMENTS.find((item) => item.key === segment) ?? USER_SEGMENTS[0];
                const end = filtered.length;
                if (end === 0) return `Showing 0 of ${current.count} ${current.noun}`;
                if (end === 1) return `Showing 1 of ${current.count} ${current.noun}`;
                return `Showing 1–${end} of ${current.count} ${current.noun}`;
              })()}
            />
          </div>

          {selectedUser ? (
            <UserDetailModal user={selectedUser} onClose={() => setSelectedUser(null)} />
          ) : null}
        </>
      )}
    </div>
  );
}
