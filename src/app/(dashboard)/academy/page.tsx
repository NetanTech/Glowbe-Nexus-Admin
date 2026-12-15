import { Suspense } from "react";
import AcademyHome from "./components/AcademyHome";

export default function AcademyPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[#6C6C6C]">Loading Academy…</p>}>
      <AcademyHome />
    </Suspense>
  );
}
