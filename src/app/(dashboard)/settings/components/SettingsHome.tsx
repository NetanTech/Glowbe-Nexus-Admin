"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ExportSquareIcon } from "@/app/(dashboard)/dashboard/components/kpi-icons";
import ActivityLogPanel from "./ActivityLogPanel";
import AdminTeamPanel from "./AdminTeamPanel";
import MyAccountPanel from "./MyAccountPanel";
import { SETTINGS_TABS, type SettingsTab } from "./settings-data";

const SUBTITLES: Record<SettingsTab, string> = {
  team: "Who can access the back office",
  activity: "Every admin action, with who did it and why.",
  account: "Who can access the back office",
};

function SettingsHomeInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<SettingsTab>("team");
  const [inviteOpen, setInviteOpen] = useState(false);

  useEffect(() => {
    const next = searchParams.get("tab");
    if (next === "team" || next === "activity" || next === "account") {
      setTab(next);
    }
  }, [searchParams]);

  const selectTab = (next: SettingsTab) => {
    setTab(next);
    setInviteOpen(false);
    const params = new URLSearchParams(searchParams.toString());
    if (next === "team") {
      params.delete("tab");
    } else {
      params.set("tab", next);
    }
    const query = params.toString();
    router.replace(query ? `/settings?${query}` : "/settings");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-dm text-[24px] font-semibold tracking-[-0.48px] text-black">
            Settings
          </h1>
          <p className="mt-1 max-w-[720px] font-dm text-[16px] leading-6 tracking-[-0.32px] text-[#6C6C6C]">
            {SUBTITLES[tab]}
          </p>
        </div>

        {tab === "team" ? (
          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#2A446B] px-3.5 text-[14px] font-medium tracking-[-0.28px] text-white hover:bg-[#243c5e]"
          >
            <span className="text-[18px] leading-none">+</span>
            Invite admin
          </button>
        ) : tab === "activity" ? (
          <button
            type="button"
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#E7E7E7] bg-white px-3.5 text-[14px] font-medium tracking-[-0.28px] text-black hover:bg-[#F9F9F9]"
          >
            <ExportSquareIcon />
            Export CSV
          </button>
        ) : null}
      </div>

      <div className="border-b border-[#E7E7E7]">
        <div className="flex items-center gap-7">
          {SETTINGS_TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => selectTab(item.key)}
              className={`relative px-0.5 pb-3 text-[16px] tracking-[-0.32px] transition ${
                item.key === tab
                  ? "font-semibold text-[#2A446B]"
                  : "font-medium text-[#6C6C6C] hover:text-[#242424]"
              }`}
            >
              {item.label}
              {item.key === tab ? (
                <span className="absolute inset-x-0 -bottom-px h-0.5 bg-[#2A446B]" />
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {tab === "team" ? (
        <AdminTeamPanel inviteOpen={inviteOpen} onInviteOpenChange={setInviteOpen} />
      ) : tab === "activity" ? (
        <ActivityLogPanel />
      ) : (
        <MyAccountPanel />
      )}
    </div>
  );
}

export default function SettingsHome() {
  return (
    <Suspense
      fallback={
        <div className="font-dm text-[16px] text-[#6C6C6C]">Loading settings…</div>
      }
    >
      <SettingsHomeInner />
    </Suspense>
  );
}
