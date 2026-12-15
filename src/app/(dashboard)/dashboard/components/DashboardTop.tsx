"use client";

import { useEffect, useMemo, useState } from "react";
import {
  USER_UPDATED_EVENT,
  fetchCurrentUser,
  getCachedUser,
  type CurrentUser,
} from "@/lib/auth-api";
import { DocumentDownloadIcon, ExportSquareIcon } from "./kpi-icons";
import ExportReportModal from "./ExportReportModal";

type Tab = "Overview" | "Reports";
type OverviewRange = "7 days" | "30 days" | "90 days" | "12 months";
type ReportRange = "Month" | "Quarter" | "Year" | "Custom";
type Range = OverviewRange | ReportRange;

const OVERVIEW_RANGES: OverviewRange[] = ["7 days", "30 days", "90 days", "12 months"];
const REPORT_RANGES: ReportRange[] = ["Month", "Quarter", "Year", "Custom"];

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function firstName(name: string) {
  const part = name.trim().split(/\s+/)[0];
  return part || "there";
}

export default function DashboardTop({
  tab,
  range,
  onTabChange,
  onRangeChange,
}: {
  tab: Tab;
  range: Range;
  onTabChange: (tab: Tab) => void;
  onRangeChange: (range: Range) => void;
}) {
  const isReports = tab === "Reports";
  const [exportOpen, setExportOpen] = useState(false);
  const [user, setUser] = useState<CurrentUser | null>(getCachedUser());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const next = await fetchCurrentUser();
      if (!cancelled && next) setUser(next);
    })();
    const onUser = (e: Event) => {
      const detail = (e as CustomEvent<CurrentUser>).detail;
      if (detail) setUser(detail);
    };
    window.addEventListener(USER_UPDATED_EVENT, onUser);
    return () => {
      cancelled = true;
      window.removeEventListener(USER_UPDATED_EVENT, onUser);
    };
  }, []);

  const greeting = useMemo(() => {
    const now = new Date();
    const name = firstName(user?.name || "");
    return `${greetingForHour(now.getHours())}, ${name}`;
  }, [user?.name]);

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    []
  );

  return (
    <>
      <div className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="font-dm text-[28px] font-semibold tracking-tight text-[#17253B]">
              {isReports ? "Dashboard" : greeting}
            </h1>
            <p
              className={`mt-1.5 font-dm text-[16px] leading-6 tracking-[-0.02em] text-[#6C6C6C] ${
                isReports ? "max-w-[520px]" : "max-w-[377px]"
              }`}
            >
              {isReports
                ? "Revenue, money flow, growth of the user base and product sales."
                : `Here's what needs your attention today, ${todayLabel}.`}
            </p>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-3 lg:mt-2">
            {isReports ? (
              <>
                <div className="flex items-center gap-1 rounded-full bg-[#F9F9F9] p-1">
                  {REPORT_RANGES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => onRangeChange(item)}
                      className={`rounded-full px-3 py-1.5 text-[12px] font-medium transition ${
                        range === item
                          ? "bg-white text-[#101828] shadow-[0_1px_3px_rgba(16,24,40,0.12)]"
                          : "text-[#667085] hover:text-[#101828]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setExportOpen(true)}
                  className="inline-flex h-9 w-[125px] items-center justify-center gap-2.5 rounded-lg bg-[#2A446B] px-3 py-2 text-[13px] font-medium text-white hover:bg-[#243c5e]"
                >
                  <ExportSquareIcon />
                  Export CSV
                </button>
              </>
            ) : (
              <>
                <div className="flex h-10 w-[342px] max-w-full items-center gap-1 rounded-[100px] bg-[#F9F9F9] p-1">
                  {OVERVIEW_RANGES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => onRangeChange(item)}
                      className={`h-full flex-1 rounded-full px-2 text-[13px] font-medium transition ${
                        range === item
                          ? "bg-white text-[#101828] shadow-[0_1px_3px_rgba(16,24,40,0.12)]"
                          : "text-[#667085] hover:text-[#101828]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setExportOpen(true)}
                  className="inline-flex h-9 items-center gap-2.5 rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-[13px] font-medium text-[#344054] hover:bg-[#F9FAFB]"
                >
                  <DocumentDownloadIcon />
                  Export
                </button>
              </>
            )}
          </div>
        </div>

        <div className="border-b border-[#EAECF0]">
          <div className="flex items-center gap-1">
            {(["Overview", "Reports"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onTabChange(item)}
                className={`relative px-3 py-2.5 text-[14px] font-medium transition ${
                  tab === item ? "text-[#17253B]" : "text-[#667085] hover:text-[#101828]"
                }`}
              >
                {item}
                {tab === item ? (
                  <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-[#17253B]" />
                ) : null}
              </button>
            ))}
          </div>
        </div>
      </div>

      {exportOpen ? <ExportReportModal onClose={() => setExportOpen(false)} /> : null}
    </>
  );
}

export type { Tab, Range, OverviewRange, ReportRange };
