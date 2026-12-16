"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Announcement } from "./support-data";
import AnnouncementConfirmModal from "./AnnouncementConfirmModal";

const DEFAULT_TITLE = "Platform maintenance on 6 Dec";
const DEFAULT_MESSAGE =
  "We'll be carrying out scheduled maintenance on Saturday 6 Dec from 01:00 to 03:00 WAT. Your balances and investments are safe, and daily growth will update as normal once we're back.";

const AUDIENCES = [
  "All users",
  "Investors",
  "Course students",
  "Mentorship members",
  "Specific plan",
] as const;

const CHANNELS = ["In-app", "Email", "Push", "SMS"] as const;

function InfoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <circle cx="9" cy="9" r="7" stroke="#2A446B" strokeWidth="1.2" />
      <path d="M9 8v4" stroke="#2A446B" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="9" cy="6" r="0.8" fill="#2A446B" />
    </svg>
  );
}

function NotificationIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12.02 2.91c-3.31 0-6 2.69-6 6v2.89c0 .61-.26 1.54-.57 2.06L4.3 15.77c-.71 1.18-.22 2.49 1.08 2.49h13.24c1.3 0 1.79-1.31 1.08-2.49l-1.15-1.91c-.31-.52-.57-1.45-.57-2.06V8.91c0-3.3-2.7-6-6-6Z"
        stroke="#2A446B"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
      />
      <path
        d="M12 6.42v3"
        stroke="#2A446B"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
      />
      <path
        d="M15.04 18.5c-.69.99-1.84 1.64-3.16 1.64-1.32 0-2.48-.65-3.16-1.64"
        stroke="#2A446B"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M14.67 1.33 7.2 8.8M14.67 1.33 10 14.67l-2.8-5.87L1.33 6l13.34-4.67Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="m4.5 6.75 4.5 4.5 4.5-4.5"
        stroke="#242424"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChipToggle({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-[42px] items-center gap-2 rounded-[10px] border px-3.5 text-[14px] tracking-[-0.28px] transition ${
        active
          ? "border-[#2A446B] bg-[#F5F7FA] font-medium text-[#2A446B]"
          : "border-[#E7E7E7] bg-white text-[#242424] hover:bg-[#F9F9F9]"
      }`}
    >
      <span
        className={`inline-flex size-4 items-center justify-center rounded-[4px] border ${
          active ? "border-[#2A446B] bg-[#2A446B]" : "border-[#D0D5DD] bg-white"
        }`}
      >
        {active ? (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
            <path
              d="m2 5 2.2 2.2L8 3"
              stroke="white"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : null}
      </span>
      {label}
    </button>
  );
}

function SelectField({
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
    <label className="flex w-full flex-col gap-2">
      <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">{label}</span>
      <span className="relative block w-full">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full appearance-none rounded-[10px] border border-[#E7E7E7] bg-white px-3.5 pr-10 font-dm text-[14px] tracking-[-0.28px] text-[#242424] outline-none focus:border-[#2A446B]"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
          <ChevronDownIcon />
        </span>
      </span>
    </label>
  );
}

export default function AnnouncementCompose({
  initial,
}: {
  initial?: Announcement | null;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? DEFAULT_TITLE);
  const [message, setMessage] = useState(initial?.message ?? DEFAULT_MESSAGE);
  const [audiences, setAudiences] = useState<string[]>(
    initial?.audience.startsWith("All users")
      ? ["All users"]
      : initial?.audience.startsWith("Investors")
        ? ["Investors"]
        : initial?.audience.startsWith("Group")
          ? ["Mentorship members"]
          : initial?.audience.startsWith("Plan")
            ? ["Specific plan"]
            : ["All users"],
  );
  const [channels, setChannels] = useState<string[]>(initial?.channels ?? ["In-app", "Email"]);
  const [whenMode, setWhenMode] = useState<"now" | "schedule">("schedule");
  const [date, setDate] = useState("05 Dec 2026");
  const [time, setTime] = useState("18:00");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const audienceReach = useMemo(() => {
    if (audiences.includes("All users")) return { count: "12,480", label: "All users" };
    if (audiences.includes("Investors")) return { count: "4,312", label: "Investors" };
    if (audiences.includes("Course students")) return { count: "2,140", label: "Course students" };
    if (audiences.includes("Mentorship members")) {
      return { count: "318", label: "Mentorship members" };
    }
    if (audiences.includes("Specific plan")) return { count: "1,904", label: "Specific plan" };
    return null;
  }, [audiences]);

  const recipientNote = audienceReach
    ? `${audienceReach.count} people will receive this.`
    : "Select an audience to estimate reach.";

  const confirmDetails = useMemo(() => {
    const audienceLabel = audienceReach
      ? `${audienceReach.label} · ${audienceReach.count} people`
      : audiences.length > 0
        ? audiences.join(", ")
        : "No audience selected";
    const channelsLabel = channels.length > 0 ? channels.join(", ") : "No channels selected";
    const whenLabel =
      whenMode === "schedule"
        ? `${date}, ${time} WAT (scheduled)`
        : "Send immediately";
    return {
      title,
      audienceLabel,
      channelsLabel,
      whenLabel,
      scheduled: whenMode === "schedule",
    };
  }, [audienceReach, audiences, channels, date, time, title, whenMode]);

  const toggleAudience = (label: string) => {
    setAudiences((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );
  };

  const toggleChannel = (label: string) => {
    setChannels((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );
  };

  return (
    <div className="space-y-5">
      {confirmOpen ? (
        <AnnouncementConfirmModal
          details={confirmDetails}
          onClose={() => setConfirmOpen(false)}
          onConfirm={() => {
            setConfirmOpen(false);
            router.push("/support?tab=announcements");
          }}
        />
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-dm text-[24px] font-semibold tracking-[-0.48px] text-black">
            New announcement
          </h1>
          <p className="mt-1 font-dm text-[16px] leading-6 tracking-[-0.32px] text-[#6C6C6C]">
            Write once, send to the right audience.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.push("/support?tab=announcements")}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E7E7E7] bg-white px-3.5 text-[14px] font-medium tracking-[-0.28px] text-black hover:bg-[#F9F9F9]"
          >
            Save draft
          </button>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#1E304C] px-3.5 text-[14px] font-medium tracking-[-0.28px] text-white hover:bg-[#162338]"
          >
            <SendIcon />
            Send now
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1 space-y-5 rounded-xl border border-[#E7E7E7] bg-white p-5">
          <label className="flex flex-col gap-2">
            <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-11 w-full rounded-[10px] border border-[#E7E7E7] bg-white px-3.5 font-dm text-[16px] tracking-[-0.32px] text-[#242424] outline-none focus:border-[#2A446B]"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">Message</span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              className="min-h-[120px] w-full resize-none rounded-[10px] border border-[#E7E7E7] bg-white px-3.5 py-3 font-dm text-[14px] leading-6 tracking-[-0.28px] text-[#242424] outline-none focus:border-[#2A446B]"
            />
          </label>

          <div className="space-y-3">
            <p className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">Audience</p>
            <div className="flex flex-wrap gap-2.5">
              {AUDIENCES.map((item) => (
                <ChipToggle
                  key={item}
                  label={item}
                  active={audiences.includes(item)}
                  onClick={() => toggleAudience(item)}
                />
              ))}
            </div>
            <p className="font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">{recipientNote}</p>
          </div>

          <div className="space-y-3">
            <p className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">Channels</p>
            <div className="flex flex-wrap gap-2.5">
              {CHANNELS.map((item) => (
                <ChipToggle
                  key={item}
                  label={item}
                  active={channels.includes(item)}
                  onClick={() => toggleChannel(item)}
                />
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">When</p>
            <div className="flex flex-wrap gap-2.5">
              <ChipToggle
                label="Send now"
                active={whenMode === "now"}
                onClick={() => setWhenMode("now")}
              />
              <ChipToggle
                label="Schedule"
                active={whenMode === "schedule"}
                onClick={() => setWhenMode("schedule")}
              />
            </div>
            {whenMode === "schedule" ? (
              <div className="grid w-full gap-3 sm:grid-cols-2">
                <SelectField
                  label="Date"
                  value={date}
                  options={[
                    "05 Dec 2026",
                    "06 Dec 2026",
                    "07 Dec 2026",
                    "12 Dec 2026",
                    "20 Dec 2026",
                  ]}
                  onChange={setDate}
                />
                <SelectField
                  label="Time (WAT)"
                  value={time}
                  options={["09:00", "12:00", "15:00", "18:00", "21:00"]}
                  onChange={setTime}
                />
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-4 xl:w-[380px]">
          <p className="font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
            Preview
          </p>

          <section className="rounded-xl border border-[#E7E7E7] bg-white p-4">
            <div className="flex gap-3">
              <span className="mt-6 inline-flex size-[34px] shrink-0 items-center justify-center rounded-[10px] bg-[#F5F7FA] text-[#2A446B]">
                <NotificationIcon />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-dm text-[14px] font-semibold leading-5 tracking-[-0.28px] text-black">
                  {title || "Untitled announcement"}
                </p>
                <p className="mt-1 font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
                  In-app · just now
                </p>
              </div>
            </div>
            <p className="mt-3 font-dm text-[14px] leading-5 tracking-[-0.28px] text-[#242424]">
              {message || "Message preview will appear here."}
            </p>
          </section>

          <section className="rounded-xl border border-[#E7E7E7] bg-white p-4">
            <p className="font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">Email subject</p>
            <p className="mt-2 font-dm text-[14px] font-medium tracking-[-0.28px] text-black">
              {title || "Untitled announcement"}
            </p>
            <p className="mt-2 font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
              From: Glowbe Nexus &lt;hello@glowbenexus.com&gt;
            </p>
          </section>

          <div className="flex items-start gap-2.5 rounded-[10px] border border-[#E7E7E7] bg-[#F5F7FA] px-3.5 py-3">
            <span className="mt-0.5 shrink-0">
              <InfoIcon />
            </span>
            <p className="font-dm text-[13px] leading-5 tracking-[-0.26px] text-[#344054]">
              Marketing copy must not promise returns. Announcements are logged with your name.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
