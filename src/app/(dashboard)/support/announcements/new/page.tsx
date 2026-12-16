"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import AnnouncementCompose from "../../components/AnnouncementCompose";
import { findAnnouncement } from "../../components/support-data";

function ComposeInner() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const initial = id ? findAnnouncement(id) : null;
  return <AnnouncementCompose initial={initial} />;
}

export default function NewAnnouncementPage() {
  return (
    <Suspense
      fallback={
        <p className="font-dm text-[14px] text-[#6C6C6C]">Loading announcement editor…</p>
      }
    >
      <ComposeInner />
    </Suspense>
  );
}
