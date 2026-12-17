import { Suspense } from "react";
import SupportHome from "./components/SupportHome";

export default function SupportPage() {
  return (
    <Suspense
      fallback={<p className="font-dm text-[14px] text-[#6C6C6C]">Loading support…</p>}
    >
      <SupportHome />
    </Suspense>
  );
}
