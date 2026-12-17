"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  fetchAdminTicket,
  replyAdminTicket,
  updateAdminTicket,
  type AdminTicketDetail,
} from "@/lib/admin-support-api";
import { PRIORITY_STYLES, type TicketPriority, type TicketStatus } from "./support-data";

const STATUSES: TicketStatus[] = ["Open", "In progress", "Awaiting user", "Resolved", "Closed"];
const PRIORITIES: TicketPriority[] = ["High", "Normal", "Low"];

export default function TicketDrawer({
  ticketId,
  onClose,
  onUpdated,
}: {
  ticketId: string;
  onClose: () => void;
  onUpdated: (ticket: AdminTicketDetail) => void;
}) {
  const [ticket, setTicket] = useState<AdminTicketDetail | null>(null);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchAdminTicket(ticketId)
      .then((row) => {
        if (!cancelled) setTicket(row);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load the ticket");
      });
    return () => {
      cancelled = true;
    };
  }, [ticketId]);

  async function save(patch: Parameters<typeof updateAdminTicket>[1]) {
    setBusy(true);
    setError("");
    try {
      const next = await updateAdminTicket(ticketId, patch);
      setTicket(next);
      onUpdated(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the ticket");
    } finally {
      setBusy(false);
    }
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    setBusy(true);
    setError("");
    try {
      const next = await replyAdminTicket(ticketId, draft.trim());
      setTicket(next);
      setDraft("");
      onUpdated(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the reply");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/30" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="flex h-full w-full max-w-[460px] flex-col bg-white shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E7E7E7] px-5 py-4">
          <div>
            <p className="text-[12px] text-[#6C6C6C]">{ticket?.ticketId || "Ticket"}</p>
            <h2 className="font-dm text-[18px] font-semibold text-black">{ticket?.title || "Loading…"}</h2>
            {ticket ? (
              <p className="mt-1 text-[13px] text-[#667085]">
                {ticket.userName} · {ticket.userEmail}
              </p>
            ) : null}
          </div>
          <button type="button" onClick={onClose} className="text-[13px] font-medium text-[#667085]">
            Close
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {error ? <p className="text-[13px] text-red-600">{error}</p> : null}
          {ticket?.messages.map((message) => (
            <div key={message.id} className="rounded-lg bg-[#F8F9FB] px-3 py-2">
              <p className="text-[12px] font-semibold text-[#1B2430]">
                {message.author === "system" ? "System" : message.name}{" "}
                <span className="font-normal text-[#98A2B3]">{message.time}</span>
              </p>
              <p className="mt-1 whitespace-pre-line text-[13px] text-[#344054]">{message.body}</p>
            </div>
          ))}
        </div>

        {ticket ? (
          <form onSubmit={send} className="space-y-3 border-t border-[#E7E7E7] px-5 py-4">
            <div className="grid grid-cols-2 gap-2">
              <select
                value={ticket.status}
                disabled={busy}
                onChange={(e) => void save({ status: e.target.value as TicketStatus })}
                className="rounded-lg border border-[#E7E7E7] px-2 py-2 text-[13px]"
              >
                {STATUSES.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
              <select
                value={ticket.priority}
                disabled={busy}
                onChange={(e) => void save({ priority: e.target.value as TicketPriority })}
                className={`rounded-lg border border-[#E7E7E7] px-2 py-2 text-[13px] ${PRIORITY_STYLES[ticket.priority]}`}
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority}>{priority}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void save({ assignee: "me" })}
                className="rounded-lg border border-[#E7E7E7] px-3 py-2 text-[12px] font-medium"
              >
                Assign to me
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void save({ assignee: "unassigned" })}
                className="rounded-lg border border-[#E7E7E7] px-3 py-2 text-[12px] font-medium"
              >
                Unassign
              </button>
            </div>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
              placeholder="Reply to the user"
              className="w-full rounded-lg border border-[#E7E7E7] px-3 py-2 text-[13px]"
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              className="rounded-lg bg-[#1E304C] px-3.5 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
            >
              {busy ? "Saving…" : "Send reply"}
            </button>
          </form>
        ) : null}
      </aside>
    </div>
  );
}
