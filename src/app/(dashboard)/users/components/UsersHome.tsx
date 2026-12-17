"use client";

import { useEffect, useMemo, useState } from "react";
import { AttentionEyeIcon } from "@/app/(dashboard)/dashboard/components/attention-icons";
import { ExportSquareIcon } from "@/app/(dashboard)/dashboard/components/kpi-icons";
import AdminPagination from "@/components/dashboard/AdminPagination";
import {
  downloadUsersCsv,
  fetchAdminUser,
  fetchAdminUsers,
  type UsersMeta,
} from "@/lib/admin-users-api";
import CountryFlag from "./CountryFlag";
import KycVerification from "./KycVerification";
import UserDetailModal from "./UserDetailModal";
import {
  KYC_STYLES,
  STATUS_STYLES,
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

function Pill({ label, className }: { label: string; className: string }) {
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

function formatJoined(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function UsersHome() {
  const [tab, setTab] = useState<PageTab>("all");
  const [segment, setSegment] = useState<UserSegment>("all");
  const [query, setQuery] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [kyc, setKyc] = useState("KYC: All");
  const [status, setStatus] = useState("Status: All");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [meta, setMeta] = useState<UsersMeta>({ total: 0, frozen: 0, investors: 0, buyers: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [exportError, setExportError] = useState("");

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQ(query.trim()), 300);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const statusParam =
          status === "Status: Frozen"
            ? "frozen"
            : status === "Status: Active"
              ? "active"
              : "all";
        const data = await fetchAdminUsers({
          q: debouncedQ,
          status: statusParam,
          segment,
        });
        if (cancelled) return;
        setUsers(data.users);
        setMeta(data.meta);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load users");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [debouncedQ, segment, status]);

  const segments = useMemo(
    () => [
      { key: "all" as const, label: "All users", count: String(meta.total), noun: "users" },
      {
        key: "investors" as const,
        label: "Investors",
        count: String(meta.investors),
        noun: "investors",
      },
      { key: "buyers" as const, label: "Buyers", count: String(meta.buyers), noun: "buyers" },
      { key: "frozen" as const, label: "Frozen", count: String(meta.frozen), noun: "frozen accounts" },
    ],
    [meta]
  );

  const filtered = useMemo(() => {
    return users.filter((user) => {
      if (kyc !== "KYC: All" && user.kyc !== (kyc.replace("KYC: ", "") as KycStatus)) {
        return false;
      }
      return true;
    });
  }, [users, kyc]);

  async function openUser(user: AdminUser) {
    setSelectedUser(user);
    try {
      const detail = await fetchAdminUser(user.id);
      if (detail) setSelectedUser(detail);
    } catch {
      // keep list row data
    }
  }

  async function onExport() {
    setExportError("");
    try {
      await downloadUsersCsv();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "Export failed");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-dm text-[24px] font-semibold tracking-[-0.48px] text-black">Users</h1>
          <p className="mt-1 max-w-[560px] font-dm text-[16px] leading-6 tracking-[-0.32px] text-[#6C6C6C]">
            {tab === "kyc"
              ? "Identity checks from submitted BVN data. Full Dojah review queue is still upcoming."
              : "Live customer accounts, verification, wallets and status."}
          </p>
          {exportError ? <p className="mt-2 text-[13px] text-red-600">{exportError}</p> : null}
          {error ? <p className="mt-2 text-[13px] text-red-600">{error}</p> : null}
        </div>

        <button
          type="button"
          onClick={onExport}
          className="inline-flex h-9 w-[125px] shrink-0 items-center justify-center gap-2.5 rounded-lg bg-[#2A446B] px-3 py-2 text-[13px] font-medium text-white hover:bg-[#243c5e]"
        >
          <ExportSquareIcon />
          Export CSV
        </button>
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
        <div className="space-y-3">
          <p className="rounded-xl border border-[#EAECF0] bg-[#F9FAFB] px-4 py-3 text-[13px] text-[#667085]">
            Dojah review queue is still mock. Use All users and identity chips (Approved / Not started)
            from live BVN submissions for now.
          </p>
          <KycVerification />
        </div>
      ) : (
        <>
          <div className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full bg-[#F9F9F9] p-1 sm:flex-nowrap">
            {segments.map((item) => {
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
                "KYC: Not started",
              ]}
              onChange={setKyc}
            />
            <FilterSelect
              label="Status"
              value={status}
              options={["Status: All", "Status: Active", "Status: Frozen"]}
              onChange={setStatus}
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
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-[14px] text-[#667085]">
                        Loading users…
                      </td>
                    </tr>
                  ) : null}

                  {!loading &&
                    filtered.map((user) => (
                      <tr
                        key={user.id}
                        onDoubleClick={() => openUser(user)}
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
                            <CountryFlag code={user.countryCode === "—" ? "NG" : user.countryCode} />
                            {user.country}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <Pill
                            label={user.kyc}
                            className={KYC_STYLES[user.kyc as KycStatus] || KYC_STYLES["Not started"]}
                          />
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="whitespace-nowrap text-[14px] tracking-[-0.28px] text-[#242424]">
                            {walletBalancesLabel(user)}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="whitespace-nowrap text-[14px] tracking-[-0.28px] text-[#242424]">
                            {user.investmentsCount > 0 ? `${user.investmentsCount}` : "—"}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-[13px] text-[#344054]">
                          {formatJoined(user.joined)}
                        </td>
                        <td className="px-4 py-3.5">
                          <Pill
                            label={user.status}
                            className={STATUS_STYLES[user.status as UserStatus]}
                          />
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            aria-label={`View ${user.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              openUser(user);
                            }}
                            className="inline-flex items-center justify-center text-[#667085] hover:opacity-70"
                          >
                            <AttentionEyeIcon />
                          </button>
                        </td>
                      </tr>
                    ))}

                  {!loading && filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-[14px] text-[#667085]">
                        No users match these filters.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <AdminPagination
              summary={(() => {
                const current = segments.find((item) => item.key === segment);
                const total = current?.count || String(meta.total);
                const noun = current?.noun || "users";
                return `Showing ${filtered.length} of ${total} ${noun}`;
              })()}
            />
          </div>

          {selectedUser ? (
            <UserDetailModal
              user={selectedUser}
              onClose={() => setSelectedUser(null)}
              onUserUpdated={(next) => {
                setSelectedUser(next);
                setUsers((prev) => prev.map((u) => (u.id === next.id ? { ...u, ...next } : u)));
              }}
            />
          ) : null}
        </>
      )}
    </div>
  );
}
