"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ExportSquareIcon } from "@/app/(dashboard)/dashboard/components/kpi-icons";
import { downloadBuyersCsv } from "@/lib/admin-academy-api";
import AcademyOpsPanel from "./AcademyOpsPanel";
import AccessQueuePanel from "./AccessQueuePanel";
import CataloguePanel from "./CataloguePanel";
import LiveCataloguePanel from "./LiveCataloguePanel";
import PrivateApplicationsPanel from "./PrivateApplicationsPanel";
import PurchasesPanel from "./PurchasesPanel";

type PageTab = "catalogue" | "access" | "purchases" | "private";
type CatalogueKind = "courses" | "mentorship";

const TABS = [
  { key: "catalogue" as const, label: "Catalogue" },
  { key: "access" as const, label: "Access queues" },
  { key: "purchases" as const, label: "Purchases" },
  { key: "private" as const, label: "Private applications" },
];

const SUBTITLES: Record<PageTab, string> = {
  catalogue:
    "Set the manager email, preview videos, USD prices, renewal prices, playlist links and private video IDs. Checkout and access emails use whatever is saved here.",
  access: "Grant YouTube access after payment, and remove access after expiry.",
  purchases: "Legacy mock list. Use Access queues for live ops.",
  private: "Applicants pay a $50 consultation fee, book on Calendly, then you convert or decline.",
};

export default function AcademyHome() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<PageTab>("access");
  const [catalogueKind, setCatalogueKind] = useState<CatalogueKind>("courses");
  const [exportError, setExportError] = useState("");

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t === "catalogue" || t === "access" || t === "purchases" || t === "private") {
      setTab(t);
    }
  }, [searchParams]);

  async function onExport() {
    setExportError("");
    try {
      await downloadBuyersCsv();
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "Export failed");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-dm text-[24px] font-semibold tracking-[-0.48px] text-black">
            Academy
          </h1>
          <p className="mt-1 max-w-[640px] font-dm text-[16px] leading-6 tracking-[-0.32px] text-[#6C6C6C]">
            {SUBTITLES[tab]}
          </p>
          {exportError ? <p className="mt-2 text-[13px] text-red-600">{exportError}</p> : null}
        </div>

        {tab === "access" || tab === "purchases" ? (
          <button
            type="button"
            onClick={onExport}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#E7E7E7] bg-white px-3 py-2 text-[14px] font-medium tracking-[-0.28px] text-black hover:bg-[#F9F9F9]"
          >
            <ExportSquareIcon />
            Export CSV
          </button>
        ) : null}
      </div>

      <div className="border-b border-[#E7E7E7]">
        <div className="flex flex-wrap items-center gap-7">
          {TABS.map((item) => (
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

      {tab === "catalogue" ? (
        <div className="space-y-4">
          <div className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full bg-[#F9F9F9] p-1">
            {(
              [
                { key: "courses" as const, label: "Courses" },
                { key: "mentorship" as const, label: "Mentorship tiers" },
              ] as const
            ).map((item) => {
              const active = catalogueKind === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setCatalogueKind(item.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[14px] tracking-[-0.28px] transition ${
                    active
                      ? "bg-white font-semibold text-black shadow-[0px_1.5px_4px_-1px_rgba(16,25,40,0.07)]"
                      : "font-medium text-[#6C6C6C] hover:text-[#242424]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          {catalogueKind === "courses" ? (
            <>
              <AcademyOpsPanel />
              <LiveCataloguePanel />
            </>
          ) : (
            <CataloguePanel catalogueKind="mentorship" />
          )}
        </div>
      ) : null}

      {tab === "access" ? <AccessQueuePanel /> : null}
      {tab === "purchases" ? <PurchasesPanel /> : null}
      {tab === "private" ? <PrivateApplicationsPanel /> : null}
    </div>
  );
}
