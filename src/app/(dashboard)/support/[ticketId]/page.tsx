import { Suspense } from "react";
import Link from "next/link";
import { findTicketByParam } from "../components/support-data";
import TicketThread from "../components/TicketThread";

function MissingTicket() {
  return (
    <div className="space-y-3">
      <h1 className="font-dm text-[24px] font-semibold tracking-[-0.48px] text-black">
        Ticket not found
      </h1>
      <p className="font-dm text-[16px] tracking-[-0.32px] text-[#6C6C6C]">
        No support ticket matches this link.
      </p>
      <Link
        href="/support"
        className="inline-flex font-dm text-[14px] font-medium tracking-[-0.28px] text-[#2A446B] hover:underline"
      >
        Back to tickets
      </Link>
    </div>
  );
}

async function TicketBody({ params }: { params: Promise<{ ticketId: string }> }) {
  const { ticketId } = await params;
  const ticket = findTicketByParam(ticketId);
  if (!ticket) return <MissingTicket />;
  return <TicketThread ticket={ticket} />;
}

export default function SupportTicketPage({
  params,
}: {
  params: Promise<{ ticketId: string }>;
}) {
  return (
    <Suspense fallback={<p className="font-dm text-[14px] text-[#6C6C6C]">Loading ticket…</p>}>
      <TicketBody params={params} />
    </Suspense>
  );
}
