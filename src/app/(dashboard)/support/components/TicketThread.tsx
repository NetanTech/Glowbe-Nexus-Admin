"use client";

import { useState } from "react";
import Link from "next/link";
import { AttentionEyeIcon, AttentionMoneySendIcon } from "@/app/(dashboard)/dashboard/components/attention-icons";
import {
  MESSAGE_KIND_LABELS,
  MESSAGE_KIND_STYLES,
  PRIORITY_FLAG,
  PRIORITY_STYLES,
  TICKET_STATUS_STYLES,
  getTicketThread,
  type SupportTicket,
} from "./support-data";

function FlagIcon({ color }: { color: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M2.5 10.5V1.5h.01M2.5 2h6.2L7.4 4.25 8.7 6.5H2.5"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PaperclipIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M9.5 4.5 5.25 8.75a2.121 2.121 0 0 0 3 3L12.5 7.5a3.536 3.536 0 1 0-5-5L3.25 6.75a4.95 4.95 0 0 0 7 7l4.25-4.25"
        stroke="#242424"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="m3.5 5.25 3.5 3.5 3.5-3.5"
        stroke="#242424"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function TicketThread({ ticket }: { ticket: SupportTicket }) {
  const thread = getTicketThread(ticket);
  const status = thread.statusOverride ?? ticket.status;
  const assignee = thread.assigneeOverride ?? ticket.assignee;
  const assigneeInitials =
    thread.assigneeInitials ??
    (assignee === "Unassigned"
      ? "?"
      : assignee
          .split(" ")
          .map((part) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase());
  const [reply, setReply] = useState(thread.draftReply);

  const openedMeta =
    thread.openedSubtitle ?? `${ticket.ticketId} · opened ${thread.openedLabel}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-dm text-[24px] font-semibold tracking-[-0.48px] text-black">
            {ticket.title}
          </h1>
          <p className="mt-1 font-dm text-[16px] leading-6 tracking-[-0.32px] text-[#6C6C6C]">
            {openedMeta}
          </p>
        </div>
        <button
          type="button"
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-[#1E304C] px-3.5 text-[14px] font-medium tracking-[-0.28px] text-white hover:bg-[#162338]"
        >
          Mark resolved
        </button>
      </div>

      <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1 overflow-hidden rounded-xl border border-[#E7E7E7] bg-white">
          <div className="space-y-6 border-b border-[#E7E7E7] p-6">
            {thread.messages.map((message) => (
              <div key={message.id} className="flex gap-3">
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white"
                  style={{ backgroundColor: message.avatarColor }}
                >
                  {message.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-dm text-[14px] font-medium tracking-[-0.28px] text-black">
                      {message.author}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-medium tracking-[-0.24px] ${MESSAGE_KIND_STYLES[message.kind]}`}
                    >
                      {MESSAGE_KIND_LABELS[message.kind]}
                    </span>
                    <span className="font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
                      {message.time}
                    </span>
                  </div>
                  <div
                    className={`mt-2 rounded-[10px] px-4 py-3 font-dm text-[14px] leading-5 tracking-[-0.28px] text-[#242424] ${
                      message.kind === "internal" ? "bg-[#FEF6E8]" : "bg-[#F9F9F9]"
                    }`}
                  >
                    {message.body}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4 p-5">
            <div className="inline-flex rounded-full bg-[#F9F9F9] p-1">
              <span className="rounded-full bg-white px-3.5 py-1.5 text-[14px] font-semibold tracking-[-0.28px] text-black shadow-[0px_1.5px_4px_-1px_rgba(16,25,40,0.07)]">
                Reply to user
              </span>
            </div>

            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={3}
              className="min-h-[96px] w-full resize-none rounded-[10px] border border-[#E7E7E7] bg-white px-3.5 py-3 font-dm text-[14px] leading-5 tracking-[-0.28px] text-[#242424] outline-none focus:border-[#2A446B]"
              placeholder="Write a reply to the user…"
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                className="inline-flex items-center gap-2 font-dm text-[14px] tracking-[-0.28px] text-[#242424] hover:opacity-70"
              >
                <PaperclipIcon />
                Attach
              </button>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]"
                >
                  Set status: Awaiting user
                  <ChevronDownIcon />
                </button>
                <button
                  type="button"
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-[#1E304C] px-3.5 text-[14px] font-medium tracking-[-0.28px] text-white hover:bg-[#162338]"
                >
                  Send reply
                </button>
              </div>
            </div>
            <p className="font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
              The user gets an email for every reply sent from Support.
            </p>
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-4 xl:w-[340px]">
          <section className="rounded-xl border border-[#E7E7E7] bg-white p-5">
            <h2 className="font-dm text-[16px] font-semibold tracking-[-0.32px] text-black">
              Ticket
            </h2>
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">Status</span>
                <span
                  className={`inline-flex h-6 items-center rounded-full px-3 text-[14px] ${TICKET_STATUS_STYLES[status]}`}
                >
                  {status}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
                  Priority
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium tracking-[-0.24px] ${PRIORITY_STYLES[ticket.priority]}`}
                >
                  <FlagIcon color={PRIORITY_FLAG[ticket.priority]} />
                  {ticket.priority}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
                  Assignee
                </span>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 font-dm text-[14px] tracking-[-0.28px] text-[#242424]"
                >
                  <span className="flex size-8 items-center justify-center rounded-full bg-[#0E8938] text-[12px] font-semibold text-white">
                    {assigneeInitials}
                  </span>
                  {assignee}
                  <ChevronDownIcon />
                </button>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
                  Category
                </span>
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                  {ticket.category}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">Opened</span>
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                  {thread.openedLabel}
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#E7E7E7] bg-white p-5">
            <h2 className="font-dm text-[16px] font-semibold tracking-[-0.32px] text-black">User</h2>
            <div className="mt-4 flex items-center gap-2.5">
              <span
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white"
                style={{ backgroundColor: ticket.avatarColor }}
              >
                {ticket.initials}
              </span>
              <div className="min-w-0">
                <p className="font-dm text-[14px] font-medium tracking-[-0.28px] text-black">
                  {ticket.userName}
                </p>
                <p className="mt-0.5 truncate font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
                  {thread.userEmail}
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">KYC</span>
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                  {thread.kyc}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
                  Wallets
                </span>
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                  {thread.wallets}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
                  Open tickets
                </span>
                <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                  {thread.openTickets}
                </span>
              </div>
            </div>
            <Link
              href="/users"
              className="mt-4 inline-flex font-dm text-[14px] font-medium tracking-[-0.28px] text-[#2A446B] hover:underline"
            >
              View user profile
            </Link>
          </section>

          {thread.related ? (
            <section className="rounded-xl border border-[#E7E7E7] bg-white p-5">
              <h2 className="font-dm text-[16px] font-semibold tracking-[-0.32px] text-black">
                Related
              </h2>
              <div className="mt-4 flex items-center gap-3 rounded-[10px] border border-[#E7E7E7] px-3 py-3">
                <span className="inline-flex shrink-0 text-[#242424]">
                  <AttentionMoneySendIcon />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-dm text-[14px] font-medium tracking-[-0.28px] text-black">
                    {thread.related.title}
                  </p>
                  <p className="mt-0.5 font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
                    {thread.related.meta}
                  </p>
                </div>
                <span className="text-[#667085]">
                  <AttentionEyeIcon />
                </span>
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
