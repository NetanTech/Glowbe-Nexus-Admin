"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { Flag } from "@/components/icons";
import {
  AttentionEyeIcon,
  AttentionMessagesIcon,
  AttentionShieldIcon,
} from "@/app/(dashboard)/dashboard/components/attention-icons";
import {
  Chart2Icon,
  ExportSquareIcon,
  ReceiptIcon,
  UserIcon,
} from "@/app/(dashboard)/dashboard/components/kpi-icons";
import {
  adjustUserWallet,
  fetchAdminUser,
  updateUserStatus,
} from "@/lib/admin-users-api";
import { fetchAdminTickets, type AdminTicket } from "@/lib/admin-support-api";
import TicketDrawer from "@/app/(dashboard)/support/components/TicketDrawer";
import CountryFlag from "./CountryFlag";
import FreezeAccountModal from "./FreezeAccountModal";
import ManualCreditDebitModal from "./ManualCreditDebitModal";
import ProcessDeletionModal from "./ProcessDeletionModal";
import UnfreezeAccountModal from "./UnfreezeAccountModal";
import {
  DEFAULT_ACTIVITY,
  DEFAULT_INVESTMENTS,
  DEFAULT_INVESTMENT_SUMMARY,
  DEFAULT_PURCHASES,
  DEFAULT_SUPPORT_TICKETS,
  STATUS_STYLES,
  segmentLabel,
  type AdminUser,
} from "./users-data";

const TX_STATUS_STYLES = {
  Successful: "bg-[#E7F5EC] text-[#0E8938]",
  Pending: "bg-[#FFFAEB] text-[#B54708]",
  Failed: "bg-[#FEF3F2] text-[#B42318]",
} as const;

const INVESTMENT_STATUS_STYLES = {
  Active: "bg-[#E7F5EC] text-[#0E8938]",
  Matured: "bg-[#E9E9E9] text-[#141414]",
} as const;

const PURCHASE_PAYMENT_STYLES = {
  Paid: "bg-[#E7F5EC] text-[#0E8938]",
  "Renewal failed": "bg-[#FBE9E9] text-[#C1231D]",
  Expired: "bg-[#E9E9E9] text-[#141414]",
} as const;

const purchasePaymentChipClass =
  "inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-[14px] font-normal leading-5";

const TICKET_STATUS_STYLES: Record<string, string> = {
  Open: "bg-[#FFFBE7] text-[#E8C309]",
  "In progress": "bg-[#FEF4E2] text-[#D97706]",
  "Awaiting user": "bg-[#F2F4F7] text-[#475467]",
  Resolved: "bg-[#E7F5EC] text-[#0E8938]",
  Closed: "bg-[#F2F4F7] text-[#667085]",
};

type TabIconProps = { size?: number; className?: string };

/** Iconsax Linear: wallet-2 */
function Wallet2Icon({ size = 16, className }: TabIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M8.667 6H4.667"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.667 7.313v1.374c0 .366-.294.666-.667.68h-1.307c-.72 0-1.38-.527-1.44-1.247-.04-.42.12-.813.4-1.087.247-.253.587-.4.96-.4H14c.373.014.667.314.667.68Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.653 7.033c-.28.274-.44.667-.4 1.087.06.72.72 1.247 1.44 1.247H14V10.333C14 12.333 12.667 13.667 10.667 13.667H4.667C2.667 13.667 1.333 12.333 1.333 10.333V5.667c0-1.814 1.094-3.08 2.794-3.294.173-.026.353-.04.54-.04h6c.173 0 .34.007.5.034 1.72.2 2.833 1.473 2.833 3.3v.966h-1.387c-.373 0-.713.147-.96.4Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: tag */
function TagIcon({ size = 16, className }: TabIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M2.78 10.2 5.8 13.22c1.24 1.24 3.253 1.24 4.5 0l2.927-2.927c1.24-1.24 1.24-3.253 0-4.5L10.2 2.78c-.633-.633-1.507-.973-2.4-.927L4.467 2.013C3.133 2.073 2.073 3.133 2.007 4.46L1.847 7.793c-.04.9.3 1.774.933 2.407Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 6.333a1.667 1.667 0 1 1-3.333 0 1.667 1.667 0 0 1 3.333 0Z"
        stroke="currentColor"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Iconsax Linear: activity */
function ActivityIcon({ size = 16, className }: TabIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M6 14.667h4c3.333 0 4.667-1.334 4.667-4.667V6c0-3.333-1.334-4.667-4.667-4.667H6C2.667 1.333 1.333 2.667 1.333 6v4c0 3.333 1.334 4.667 4.667 4.667Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m4.887 9.66 1.586-2.06c.227-.293.647-.347.94-.12l1.22.96c.293.227.713.173.94-.113l1.54-1.987"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: bank */
function BankIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M7.216 1.254 12.466 3.354c.204.082.367.327.367.543v1.936c0 .321-.262.584-.583.584H1.75a.583.583 0 0 1-.583-.584V3.897c0-.216.163-.461.367-.543L6.784 1.254c.117-.047.315-.047.432 0Z"
        stroke="currentColor"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.833 12.833H1.167v-1.75c0-.321.262-.583.583-.583h10.5c.321 0 .583.262.583.583v1.75ZM2.333 10.5V6.417M4.667 10.5V6.417M7 10.5V6.417M9.333 10.5V6.417M11.667 10.5V6.417M0.583 12.833h12.834"
        stroke="currentColor"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.875 4.083a.875.875 0 1 1-1.75 0 .875.875 0 0 1 1.75 0Z"
        stroke="currentColor"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: card */
function CardIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M1.667 7.5h16.666M5 13.333h1.667M8.75 13.333H12.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.417 2.917h9.166c2.917 0 4.167 1.25 4.167 4.166v5.834c0 2.916-1.25 4.166-4.167 4.166H5.417c-2.917 0-4.167-1.25-4.167-4.166V7.083c0-2.916 1.25-4.166 4.167-4.166Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: monitor */
function MonitorIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M4.333 12.667h7.334M6.333 12.667v1.666M9.667 12.667v1.666"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.333 3.333h11.334c.733 0 1.333.6 1.333 1.334v6c0 .733-.6 1.333-1.333 1.333H2.333A1.333 1.333 0 0 1 1 10.667v-6c0-.734.6-1.334 1.333-1.334Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: money-recive */
function MoneyReceiveIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M8 14.667A6.667 6.667 0 1 0 8 1.333a6.667 6.667 0 0 0 0 13.334Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 5.333v5.334M6.333 9.333 8 11l1.667-1.667"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: user-edit */
function UserEditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M8.04 7.287a.5.5 0 0 0-.08 0 2.387 2.387 0 0 1-2.313-2.387A2.387 2.387 0 0 1 8 2.513a2.387 2.387 0 0 1 2.353 2.387 2.4 2.4 0 0 1-2.313 2.387Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.993 13.527c-1.647 0-3.294-.44-4.54-1.32-1.094-.774-1.094-2.04 0-2.807 2.48-1.754 6.614-1.754 9.08 0"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m12.62 8.333.96.96a.8.8 0 0 1 0 1.14l-2.84 2.84c-.12.12-.36.24-.527.267l-1.153.16c-.44.06-.847-.34-.78-.787l.16-1.153c.027-.167.14-.407.267-.527l2.84-2.84a.8.8 0 0 1 1.14 0l-.067-.08Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: lock */
function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M4 6.667V5.333a4 4 0 0 1 8 0v1.334"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.333 14H4.667C2.667 14 2 13.333 2 11.333V9.333C2 7.333 2.667 6.667 4.667 6.667h6.666C13.333 6.667 14 7.333 14 9.333v2c0 2-.667 2.667-2.667 2.667Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.663 10.667h.006M7.997 10.667h.006M5.33 10.667h.007"
        stroke="currentColor"
        strokeWidth="1.333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ActivityEventIcon({
  icon,
}: {
  icon: NonNullable<AdminUser["activity"]>[number]["icon"];
}) {
  switch (icon) {
    case "monitor":
      return <MonitorIcon />;
    case "money":
      return <MoneyReceiveIcon />;
    case "user-edit":
      return <UserEditIcon />;
    case "chart":
      return <Chart2Icon />;
    case "lock":
      return <LockIcon />;
  }
}

/** Iconsax Linear: send-2 */
function Send2Icon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M4.235 7.082 8.4 4.2M4.094 7.315 1.75 6.143c-.677-.34-.74-1.26-.115-1.69l7.7-5.314c.665-.46 1.545.21 1.278.975L7.98 10.85c-.25.718-1.22.885-1.715.3L4.88 9.52c-.2-.22-.3-.52-.233-.813"
        stroke="currentColor"
        strokeWidth="0.875"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: money-change (manual credit/debit) */
function MoneyChangeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M16.875 7.5v2.292c0 1.875-1.042 2.5-2.5 2.5h-1.25v-1.667c0-.833-.333-1.458-.917-1.833-.333-.208-.75-.292-1.208-.292H5.625V7.5c0-1.875 1.042-2.5 2.5-2.5h6.25c1.458 0 2.5.625 2.5 2.5Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.125 12.5v-2.292c0-1.875 1.042-2.5 2.5-2.5h6.875c.458 0 .875.084 1.208.292.584.375.917 1 .917 1.833V12.5c0 1.875-1.042 2.5-2.5 2.5H5.625c-1.458 0-2.5-.625-2.5-2.5Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.042 11.667c0 .691-.558 1.25-1.25 1.25s-1.25-.559-1.25-1.25.559-1.25 1.25-1.25 1.25.559 1.25 1.25ZM14.167 11.667h-1.042M7.292 11.667H5.833"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.333 5.833 16.875 4.375 15.417 5.833M1.667 14.167l1.458 1.458 1.458-1.458"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: shield-tick (success green) */
function ShieldTickIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M8.742 1.858 4.583 3.425C3.625 3.783 2.842 4.917 2.842 5.933v6.192c0 .983.65 2.275 1.441 2.867l3.584 2.675c1.175.883 3.108.883 4.283 0l3.584-2.675c.791-.592 1.441-1.884 1.441-2.867V5.933c0-1.025-.783-2.158-1.742-2.517L11.275 1.858c-.708-.258-1.842-.258-2.533 0Z"
        stroke="#0E8938"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m7.542 9.892 1.341 1.341 3.584-3.583"
        stroke="#0E8938"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: tick-circle (neutral) */
function TickCircleNeutralIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M10 18.333C14.583 18.333 18.333 14.583 18.333 10S14.583 1.667 10 1.667 1.667 5.417 1.667 10 5.417 18.333 10 18.333Z"
        stroke="#242424"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m6.458 10 2.359 2.358 4.725-4.716"
        stroke="#242424"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: refresh */
function RefreshIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M9.7 14.447C12.56 13.693 14.667 11.093 14.667 8c0-3.68-2.96-6.667-6.667-6.667C3.553 1.333 1.333 5.04 1.333 5.04M4.293 5.04H2.673H1.333V2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M1.333 8c0 .295.02.586.057.871M8 14.667c-.295 0-.586-.02-.871-.057M1.84 10.552a6.64 6.64 0 0 0 .871 1.506M3.942 13.289a6.64 6.64 0 0 0 1.506.871"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: add-circle */
function AddCircleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M8 14.667A6.667 6.667 0 1 0 8 1.333a6.667 6.667 0 0 0 0 13.334Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M5.333 8h5.334M8 10.667V5.333" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type DetailTab =
  | "Overview"
  | "Verification"
  | "Wallets & transactions"
  | "Investments"
  | "Purchases"
  | "Support"
  | "Activity";

const TABS: {
  key: DetailTab;
  label: string;
  Icon: ComponentType<TabIconProps>;
}[] = [
  { key: "Overview", label: "Overview", Icon: UserIcon },
  { key: "Verification", label: "Verification", Icon: AttentionShieldIcon },
  { key: "Wallets & transactions", label: "Wallets & transactions", Icon: Wallet2Icon },
  { key: "Investments", label: "Investments", Icon: Chart2Icon },
  { key: "Purchases", label: "Purchases", Icon: TagIcon },
  { key: "Support", label: "Support", Icon: AttentionMessagesIcon },
  { key: "Activity", label: "Activity", Icon: ActivityIcon },
];

/** Iconsax Linear: more */
function MoreIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M3.75 7.5C2.925 7.5 2.25 8.175 2.25 9s.675 1.5 1.5 1.5S5.25 9.825 5.25 9 4.575 7.5 3.75 7.5Z"
        stroke="#242424"
        strokeWidth="1.125"
      />
      <path
        d="M9 7.5C8.175 7.5 7.5 8.175 7.5 9S8.175 10.5 9 10.5 10.5 9.825 10.5 9 9.825 7.5 9 7.5Z"
        stroke="#242424"
        strokeWidth="1.125"
      />
      <path
        d="M14.25 7.5C13.425 7.5 12.75 8.175 12.75 9s.675 1.5 1.5 1.5S15.75 9.825 15.75 9 15.075 7.5 14.25 7.5Z"
        stroke="#242424"
        strokeWidth="1.125"
      />
    </svg>
  );
}

function MenuWalletAddIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M9.75 6.75H5.25"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 8.227v1.548c0 .412-.331.75-.75.765h-1.47c-.81 0-1.553-.593-1.62-1.403-.045-.472.135-.914.45-1.222.278-.285.66-.45 1.08-.45H15.75c.42.015.75.353.75.765Z"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.11 7.912c-.315.308-.495.75-.45 1.223.067.81.81 1.402 1.62 1.402H15.75v1.088c0 2.25-1.5 3.75-3.75 3.75H5.25C3 15.375 1.5 13.875 1.5 11.625V6.375C1.5 4.334 2.73 2.91 4.643 2.67c.195-.03.397-.045.607-.045h6.75c.195 0 .383.008.563.038C14.5 2.887 15.75 4.32 15.75 6.375v1.088h-1.56c-.42 0-.802.165-1.08.45Z"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.25 3.75v3M12.75 5.25h3"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuLockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M4.5 7.5V6a4.5 4.5 0 0 1 9 0v1.5"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.75 15.75H5.25c-2.25 0-3-.75-3-3v-2.25c0-2.25.75-3 3-3h7.5c2.25 0 3 .75 3 3v2.25c0 2.25-.75 3-3 3Z"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 12h.008M9 12h.008M6 12h.008"
        stroke="#242424"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuKeyIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M15.09 7.335a4.125 4.125 0 1 1-4.155-4.155"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m12.75 5.25 3 3L18 6"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.125 10.125 3.75 16.5M5.25 12.75l1.5 1.5"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuMonitorIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M5.25 15.75h7.5M6.75 12.75v3M11.25 12.75v3"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.25 3.75h13.5v9H2.25v-9Z"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuDocumentDownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M6.75 8.25v4.5l1.5-1.5M6.75 12.75l-1.5-1.5"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 7.5v3.75c0 3.75-1.5 5.25-5.25 5.25H6.75C3 16.5 1.5 15 1.5 11.25V6.75C1.5 3 3 1.5 6.75 1.5h3.75"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 7.5h-3c-2.25 0-3-.75-3-3v-3l6 6Z"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuTrashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M15.75 4.5c-2.318-.23-4.65-.345-6.982-.345-1.313 0-2.625.067-3.938.202L3.75 4.5"
        stroke="#D42620"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m6.375 3.735.203-1.208C6.72 1.725 6.75 1.5 7.778 1.5h2.444c1.028 0 1.065.248 1.2 1.035l.203 1.2"
        stroke="#D42620"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m14.137 6.855-.413 6.398c-.07 1.005-.127 1.897-1.912 1.897H6.188c-1.785 0-1.842-.892-1.912-1.897l-.413-6.398"
        stroke="#D42620"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.763 12.375h2.467M7.148 9.375h3.712"
        stroke="#D42620"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const MORE_MENU_ITEMS = [
  { id: "manual-credit", label: "Manual credit/debit", Icon: MenuWalletAddIcon, danger: false },
  { id: "freeze", label: "Freeze account", Icon: MenuLockIcon, danger: false },
  { id: "reset-2fa", label: "Reset two-factor", Icon: MenuKeyIcon, danger: false },
  { id: "sign-out", label: "Sign out all sessions", Icon: MenuMonitorIcon, danger: false },
  { id: "export", label: "Export user data", Icon: MenuDocumentDownloadIcon, danger: false },
  { id: "delete", label: "Process deletion request", Icon: MenuTrashIcon, danger: true },
] as const;

/** Iconsax Linear: edit-2 */
function EditIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M9.945 2.7 3.7875 9.2175c-.2325.2475-.4575.735-.5025 1.0725l-.2775 2.43c-.0975.8775.5325 1.4775 1.4025 1.3275l2.415-.4125c.3375-.06.81-.3075 1.0425-.5625L14.025 6.555c1.065-1.125 1.545-2.4075-.1125-3.975C12.2625 1.0275 11.01 1.575 9.945 2.7Z"
        stroke="#242424"
        strokeWidth="1.125"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.9175 3.7875c.3225 2.07 2.0025 3.6525 4.0875 3.8625"
        stroke="#242424"
        strokeWidth="1.125"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.25 16.5h13.5"
        stroke="#242424"
        strokeWidth="1.125"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Iconsax Linear: add (rotated -45° for close) */
function AddIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M4.5 9h9"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 13.5v-9"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M4 14V6a2 2 0 0 1 2-2h8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Iconsax Linear: tick-circle — Figma verified mark (#0E8938) */
function VerifiedIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M10 18.3333C14.5833 18.3333 18.3333 14.5833 18.3333 10C18.3333 5.41667 14.5833 1.66667 10 1.66667C5.41667 1.66667 1.66667 5.41667 1.66667 10C1.66667 14.5833 5.41667 18.3333 10 18.3333Z"
        stroke="#0E8938"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.45833 10L8.81667 12.3583L13.5417 7.64167"
        stroke="#0E8938"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CopyButton({ value }: { value: string }) {
  return (
    <button
      type="button"
      aria-label={`Copy ${value}`}
      onClick={() => void navigator.clipboard?.writeText(value)}
      className="rounded p-0.5 text-[#98A2B3] hover:bg-[#F2F4F7] hover:text-[#344054]"
    >
      <CopyIcon />
    </button>
  );
}

function WalletBalanceCards({ user }: { user: AdminUser }) {
  const wallets = (
    [
      {
        currency: "NGN" as const,
        balance: user.walletNgn,
        locked: user.ngnLocked,
        pending: user.ngnPending,
        bank: user.ngnBank,
      },
      {
        currency: "USD" as const,
        balance: user.walletUsd,
        locked: user.usdLocked,
        pending: user.usdPending,
        bank: user.usdBank,
      },
    ] as const
  ).filter((wallet) => {
    if (wallet.currency === "NGN") {
      return user.countryCode === "NG" || user.segment === "both" || user.walletNgn !== "₦0.00";
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-[#F9F9F9] p-3 sm:flex-row">
      {wallets.map((wallet) => (
        <article
          key={wallet.currency}
          className="flex min-w-0 flex-1 flex-col gap-3 rounded-xl bg-white p-[18px]"
        >
          <div className="flex items-center gap-2">
            <Flag currency={wallet.currency} size={18} />
            <span className="text-[14px] font-medium leading-5 tracking-[-0.28px] text-[#242424]">
              {wallet.currency}
            </span>
          </div>
          <p className="text-[24px] font-semibold leading-9 tracking-[-0.48px] text-black">
            {wallet.balance}
          </p>
          <p className="text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">Available</p>
          <div className="flex gap-4">
            <div className="flex flex-col gap-0.5">
              <p className="text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">Locked</p>
              <p className="text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                {wallet.locked}
              </p>
            </div>
            <div className="flex flex-col gap-0.5">
              <p className="text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                Pending withdrawal
              </p>
              <p className="text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                {wallet.pending}
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit max-w-full shrink-0 items-center gap-1.5 rounded-full border border-[#E7E7E7] px-2.5 py-1 text-[12px] leading-5 tracking-[-0.24px] text-[#505050]">
            <BankIcon />
            <span className="whitespace-nowrap">{wallet.bank}</span>
          </span>
        </article>
      ))}
    </div>
  );
}

export default function UserDetailModal({
  user,
  onClose,
  onUserUpdated,
}: {
  user: AdminUser;
  onClose: () => void;
  onUserUpdated?: (user: AdminUser) => void;
}) {
  const [tab, setTab] = useState<DetailTab>("Overview");
  const [mounted, setMounted] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [freezeOpen, setFreezeOpen] = useState(false);
  const [unfreezeOpen, setUnfreezeOpen] = useState(false);
  const [creditDebitOpen, setCreditDebitOpen] = useState(false);
  const [deletionOpen, setDeletionOpen] = useState(false);
  const [accountTickets, setAccountTickets] = useState<AdminTicket[] | null>(null);
  const [openTicketId, setOpenTicketId] = useState("");
  const moreRef = useRef<HTMLDivElement>(null);
  const liveAccount = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id);
  const showDualWallets = user.countryCode === "NG" || user.segment === "both";
  const nestedModalOpen =
    freezeOpen || unfreezeOpen || creditDebitOpen || deletionOpen;
  const moreMenuItems = MORE_MENU_ITEMS.map((item) =>
    item.id === "freeze" && user.status === "Frozen"
      ? { ...item, id: "unfreeze" as const, label: "Unfreeze account" }
      : item,
  );

  useEffect(() => {
    setMounted(true);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (nestedModalOpen) return;
        if (moreOpen) {
          setMoreOpen(false);
          return;
        }
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, moreOpen, nestedModalOpen]);

  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [moreOpen]);

  useEffect(() => {
    if (!liveAccount) return;
    let cancelled = false;
    fetchAdminTickets(user.id)
      .then((rows) => {
        if (!cancelled) setAccountTickets(rows);
      })
      .catch(() => {
        if (!cancelled) setAccountTickets([]);
      });
    return () => {
      cancelled = true;
    };
  }, [liveAccount, user.id]);

  const shownTickets = liveAccount
    ? (accountTickets ?? []).map((ticket) => ({
        id: ticket.id,
        title: ticket.title,
        meta: ticket.ticketId,
        category: ticket.category,
        assignee: ticket.assignee,
        status: ticket.status,
      }))
    : (user.supportTickets && user.supportTickets.length > 0
        ? user.supportTickets
        : DEFAULT_SUPPORT_TICKETS
      ).map((ticket) => ({ ...ticket, id: "" }));

  if (!mounted) return null;

  return (
    <>
      {createPortal(
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-black/50"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !nestedModalOpen) onClose();
      }}
    >
      {/* margin:auto centers when short; when tall, top stays reachable while scrolling */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${user.name} details`}
        className="relative mx-auto my-4 w-[calc(100%-2rem)] max-w-[880px] rounded-2xl bg-white shadow-xl sm:my-8"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-5 px-5 pt-6 sm:px-8">
          <div className="flex items-center justify-end gap-2">
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                aria-label="More actions"
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={() => setMoreOpen((open) => !open)}
                className="rounded-full border border-[#E7E7E7] p-2 hover:bg-[#F9F9F9]"
              >
                <MoreIcon />
              </button>
              {moreOpen ? (
                <div
                  role="menu"
                  aria-label="More actions"
                  className="absolute right-0 top-[calc(100%+8px)] z-20 w-[240px] overflow-hidden rounded-[14px] border border-[#E7E7E7] bg-white shadow-[0px_24px_32px_-4px_rgba(16,25,40,0.08),0px_8px_8px_-4px_rgba(16,25,40,0.03)]"
                >
                  {moreMenuItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMoreOpen(false);
                        if (item.id === "freeze") setFreezeOpen(true);
                        if (item.id === "unfreeze") setUnfreezeOpen(true);
                        if (item.id === "manual-credit") setCreditDebitOpen(true);
                        if (item.id === "delete") setDeletionOpen(true);
                      }}
                      className={`flex w-full items-center gap-3 px-4 py-[11px] text-left hover:bg-[#F9F9F9] ${
                        item.danger ? "border-t border-[#E7E7E7]" : ""
                      }`}
                    >
                      <item.Icon />
                      <span
                        className={`text-[14px] font-medium leading-5 tracking-[-0.28px] ${
                          item.danger ? "text-[#D42620]" : "text-[#242424]"
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Edit user"
              className="rounded-full border border-[#E7E7E7] p-2"
            >
              <EditIcon />
            </button>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="rounded-full bg-[#F9F9F9] p-2"
            >
              <span className="inline-flex size-[18px] -rotate-45 items-center justify-center">
                <AddIcon />
              </span>
            </button>
          </div>

          {/* Figma Stack: avatar → name → meta → chips, gap 10, all left-aligned under avatar */}
          <div className="flex flex-col items-start gap-2.5">
            <span
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[18px] font-semibold text-white"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.initials}
            </span>

            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h2 className="text-[24px] font-semibold leading-9 tracking-[-0.48px] text-black">
                {user.name}
              </h2>
              {user.kyc === "Approved" ? (
                <span className="inline-flex shrink-0" title="Verified">
                  <VerifiedIcon />
                </span>
              ) : null}
            </div>

            <p className="flex min-w-0 flex-wrap items-center gap-2 text-[14px] leading-5 tracking-[-0.28px] text-[#505050]">
              <span>{segmentLabel(user.segment)}</span>
              <span className="text-[#9A9A9A]" aria-hidden>
                •
              </span>
              <span className="inline-flex items-center gap-1.5">
                {user.email}
                <CopyButton value={user.email} />
              </span>
              <span className="text-[#9A9A9A]" aria-hidden>
                •
              </span>
              <span className="inline-flex items-center gap-1.5">
                {user.phone}
                <CopyButton value={user.phone} />
              </span>
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E7E7] bg-white px-2.5 py-1 text-[12px] font-medium tracking-[-0.24px] text-[#505050]">
                {showDualWallets ? (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <CountryFlag code="NG" size={16} />
                      <CountryFlag code="US" size={16} />
                    </span>
                    NGN &amp; USD wallets
                  </>
                ) : (
                  <>
                    <CountryFlag code={user.countryCode} size={16} />
                    {user.displayCurrency} wallet
                  </>
                )}
              </span>
              <span
                className={`inline-flex h-6 items-center rounded-full px-3 text-[14px] ${
                  user.status === "Active"
                    ? "bg-[#E7F5EC] text-[#0E8938]"
                    : STATUS_STYLES[user.status]
                }`}
              >
                {user.status}
              </span>
              <span className="inline-flex items-center rounded-full bg-[#F9F9F9] px-2.5 py-1 text-[12px] font-medium tracking-[-0.24px] text-[#505050]">
                {user.userCode} · joined {user.joined}
              </span>
            </div>
          </div>

          <div className="border-b border-[#E7E7E7]">
            <div className="-mb-px flex min-w-max items-center gap-4 overflow-x-auto">
              {TABS.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`-mb-px inline-flex items-center gap-1.5 px-0.5 pb-3 text-[14px] tracking-[-0.28px] transition ${
                    tab === key
                      ? "font-semibold text-[#2A446B]"
                      : "font-medium text-[#6C6C6C] hover:text-[#101828]"
                  }`}
                  style={{
                    borderBottom:
                      tab === key ? "2px solid #2A446B" : "2px solid transparent",
                  }}
                >
                  <span className="inline-flex size-4 shrink-0 [&_svg]:size-full">
                    <Icon size={16} />
                  </span>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6 px-5 py-5 sm:px-8">
          {tab === "Overview" ? (
            <>
              <section className="space-y-6">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-5 shrink-0 text-black [&_svg]:size-full">
                    <Wallet2Icon size={20} />
                  </span>
                  <h3 className="text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                    Wallet balances
                  </h3>
                </div>
                <WalletBalanceCards user={user} />
              </section>

              <section className="space-y-0">
                <div className="mb-6 flex items-center gap-2.5">
                  <span className="inline-flex size-5 shrink-0 text-black [&_svg]:size-full">
                    <UserIcon />
                  </span>
                  <h3 className="text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                    Personal information
                  </h3>
                </div>
                <dl className="w-full">
                  {[
                    { label: "Email", value: user.email, copy: true },
                    { label: "Phone", value: user.phone, copy: true },
                    { label: "Country", value: user.country },
                    { label: "Display currency", value: user.displayCurrency },
                    { label: "Last sign-in", value: user.lastSignIn },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center gap-4 border-t border-[#E7E7E7] py-3"
                    >
                      <dt className="w-[200px] shrink-0 text-[14px] leading-5 tracking-[-0.28px] text-[#6C6C6C]">
                        {row.label}
                      </dt>
                      <dd className="inline-flex min-w-0 flex-1 items-center gap-1.5 text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                        {row.value}
                        {row.copy ? <CopyButton value={row.value} /> : null}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <div className="flex flex-col gap-3 sm:flex-row">
                <article
                  className={`flex flex-1 items-center gap-3 rounded-2xl p-4 ${
                    user.kyc === "Approved" ? "bg-[#E7F5EC]" : "bg-[#F9F9F9]"
                  }`}
                >
                  <span className="shrink-0">
                    {user.kyc === "Approved" ? <ShieldTickIcon /> : <TickCircleNeutralIcon />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                      {user.kyc === "Approved"
                        ? "Verification approved"
                        : `Verification: ${user.kyc}`}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#505050]">
                      {user.verificationNote}
                    </p>
                  </div>
                </article>

                <article
                  className={`flex flex-1 items-center gap-3 rounded-2xl p-4 ${
                    user.status === "Frozen" ||
                    user.riskNote.toLowerCase().includes("flagged") ||
                    user.riskNote.toLowerCase().includes("watchlist")
                      ? "bg-[#FEF3F2]"
                      : "bg-[#F9F9F9]"
                  }`}
                >
                  <span className="shrink-0">
                    <TickCircleNeutralIcon />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                      {user.riskNote.toLowerCase().startsWith("no risk") ||
                      user.riskNote.toLowerCase().startsWith("no rapid")
                        ? "No risk flags"
                        : "Risk flags"}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#505050]">
                      {user.riskNote}
                    </p>
                  </div>
                </article>
              </div>
            </>
          ) : tab === "Verification" ? (
            <div className="space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-5 shrink-0 text-black [&_svg]:size-full">
                  <AttentionShieldIcon />
                </span>
                <h3 className="min-w-0 flex-1 text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                  Identity verification
                </h3>
                <span
                  className={`inline-flex h-6 shrink-0 items-center rounded-full px-3 text-[14px] ${
                    user.kyc === "Approved"
                      ? "bg-[#E7F5EC] text-[#0E8938]"
                      : user.kyc === "Rejected"
                        ? "bg-[#FEF3F2] text-[#B42318]"
                        : "bg-[#F9F9F9] text-[#505050]"
                  }`}
                >
                  {user.kyc}
                </span>
              </div>

              <dl className="w-full">
                {(
                  [
                    {
                      label: "Provider",
                      value: user.verification?.provider ?? "Not available",
                    },
                    {
                      label: "Method",
                      value: user.verification?.method ?? user.verificationNote,
                    },
                    {
                      label: "Matched name",
                      value: user.verification?.matchedName ?? user.name,
                    },
                    {
                      label: "Matched date of birth",
                      value: user.verification?.matchedDob ?? "Not available",
                    },
                    {
                      label: "Decision",
                      value: user.verification?.decision ?? user.kyc,
                    },
                    {
                      label: "Attempts used",
                      value: user.verification?.attempts ?? "Not available",
                    },
                  ] as const
                ).map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center gap-4 border-t border-[#E7E7E7] py-3"
                  >
                    <dt className="w-[200px] shrink-0 text-[14px] leading-5 tracking-[-0.28px] text-[#6C6C6C]">
                      {row.label}
                    </dt>
                    <dd className="min-w-0 flex-1 text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-5 shrink-0 text-black [&_svg]:size-full">
                  <ActivityIcon size={20} />
                </span>
                <h3 className="text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                  History
                </h3>
              </div>

              <ul className="space-y-0">
                {(
                  user.verification?.history ?? [
                    { title: `Status: ${user.kyc}`, at: user.joined },
                  ]
                ).map((item, index, list) => {
                  const isLast = index === list.length - 1;
                  return (
                    <li key={`${item.title}-${item.at}`} className="flex gap-3">
                      <div className="flex w-2.5 shrink-0 flex-col items-center">
                        <span className="mt-1 size-2.5 shrink-0 rounded-full bg-[#0F973D]" />
                        {!isLast ? (
                          <span className="mt-1 w-0.5 flex-1 bg-[#0F973D]/40" />
                        ) : null}
                      </div>
                      <div className={`min-w-0 ${isLast ? "" : "pb-2"}`}>
                        <p className="text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                          {item.at}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E7E7] px-3.5 py-2 text-[14px] font-medium tracking-[-0.28px] text-[#242424] hover:bg-[#F9F9F9]"
                >
                  <RefreshIcon />
                  Reset verification
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E7E7] px-3.5 py-2 text-[14px] font-medium tracking-[-0.28px] text-[#242424] hover:bg-[#F9F9F9]"
                >
                  <AddCircleIcon />
                  Grant extra attempt
                </button>
              </div>

              <p className="text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                ID images and selfies stay with Dojah. Overrides and resets need a reason and are
                written to the activity log.
              </p>
            </div>
          ) : tab === "Wallets & transactions" ? (
            <div className="space-y-6">
              <section className="space-y-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex size-5 shrink-0 text-black [&_svg]:size-full">
                    <Wallet2Icon size={20} />
                  </span>
                  <h3 className="min-w-0 flex-1 text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                    Wallet balances
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCreditDebitOpen(true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#E7E7E7] bg-white px-3 py-2 text-[14px] font-medium tracking-[-0.28px] text-black hover:bg-[#F9F9F9]"
                  >
                    <MoneyChangeIcon />
                    Manual credit/debit
                  </button>
                </div>
                <WalletBalanceCards user={user} />
              </section>

              <section>
                <div className="mb-6 flex items-center gap-2.5">
                  <span className="inline-flex size-5 shrink-0 text-black">
                    <BankIcon size={20} />
                  </span>
                  <h3 className="text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                    Payout accounts
                  </h3>
                </div>
                <div className="w-full">
                  {(
                    user.payoutAccounts ?? [
                      {
                        name: "GTBank",
                        detail: "0123452290 · NGN · name matched",
                        copyValue: "0123452290",
                      },
                      {
                        name: "Access Bank",
                        detail: "0123450815 · NGN · name matched",
                        copyValue: "0123450815",
                      },
                      {
                        name: "Chase Bank",
                        detail: "•••• 6620 · USD · name matched",
                        copyValue: "6620",
                      },
                      {
                        name: "PayPal",
                        detail: "i•••••i@gmail.com · USD",
                        copyValue: "isaac.adeyemi@gmail.com",
                      },
                    ]
                  ).map((account) => (
                    <div
                      key={`${account.name}-${account.detail}`}
                      className="flex items-center gap-4 border-t border-[#E7E7E7] py-3"
                    >
                      <p className="w-[200px] shrink-0 text-[14px] leading-5 tracking-[-0.28px] text-[#6C6C6C]">
                        {account.name}
                      </p>
                      <div className="inline-flex min-w-0 flex-1 items-center gap-1.5">
                        <p className="truncate text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                          {account.detail}
                        </p>
                        <CopyButton value={account.copyValue} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <div className="mb-6 flex items-center gap-2.5">
                  <span className="inline-flex size-5 shrink-0 text-black">
                    <CardIcon />
                  </span>
                  <h3 className="text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                    Debit/credit cards
                  </h3>
                </div>
                <div className="w-full">
                  {(
                    user.cards ?? [
                      {
                        brand: "Visa",
                        detail: "•••• 4821 · expires 08/28 · used for Group Mentorship",
                      },
                    ]
                  ).map((card) => (
                    <div
                      key={`${card.brand}-${card.detail}`}
                      className="flex items-center gap-4 border-t border-[#E7E7E7] py-3"
                    >
                      <p className="w-[200px] shrink-0 text-[14px] leading-5 tracking-[-0.28px] text-[#6C6C6C]">
                        {card.brand}
                      </p>
                      <p className="min-w-0 flex-1 text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                        {card.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex size-5 shrink-0 text-black [&_svg]:size-full">
                    <ReceiptIcon />
                  </span>
                  <h3 className="min-w-0 flex-1 text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                    Recent transactions
                  </h3>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#E7E7E7] bg-white px-3 py-2 text-[14px] font-medium tracking-[-0.28px] text-black hover:bg-[#F9F9F9]"
                  >
                    <span className="inline-flex size-5 items-center justify-center [&_svg]:size-5">
                      <ExportSquareIcon />
                    </span>
                    Open in Transactions
                  </button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-[#E7E7E7]">
                  <table className="w-full min-w-[760px] border-collapse text-left">
                    <thead>
                      <tr className="bg-[#F9F9F9]">
                        <th className="w-[140px] px-4 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                          Reference
                        </th>
                        <th className="w-[190px] px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                          Type
                        </th>
                        <th className="w-[120px] px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                          Amount
                        </th>
                        <th className="w-[120px] px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                          Date
                        </th>
                        <th className="px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {(
                        user.transactions ?? [
                          {
                            reference: "DEP-8F3K21Q7",
                            type: "Deposit · Stripe",
                            amount: "+$2,500.00",
                            amountTone: "credit" as const,
                            date: "01 Dec, 09:32",
                            status: "Successful" as const,
                          },
                          {
                            reference: "WDR-55K90T2A",
                            type: "Withdrawal · Chase",
                            amount: "\u2212$1,500.00",
                            amountTone: "debit" as const,
                            date: "30 Nov, 15:06",
                            status: "Pending" as const,
                          },
                          {
                            reference: "GRW-1130021",
                            type: "Daily growth",
                            amount: "+$15.94",
                            amountTone: "credit" as const,
                            date: "30 Nov, 00:05",
                            status: "Successful" as const,
                          },
                          {
                            reference: "SUB-30418",
                            type: "Group Mentorship",
                            amount: "\u2212$99.00",
                            amountTone: "debit" as const,
                            date: "01 Nov, 07:00",
                            status: "Successful" as const,
                          },
                          {
                            reference: "INV-26391",
                            type: "Investment · Aggressive",
                            amount: "\u2212$8,000.00",
                            amountTone: "debit" as const,
                            date: "10 Jun, 09:12",
                            status: "Successful" as const,
                          },
                          {
                            reference: "DEP-7H2M90XA",
                            type: "Deposit · PayPal",
                            amount: "$500.00",
                            amountTone: "neutral" as const,
                            date: "30 Oct, 11:21",
                            status: "Failed" as const,
                          },
                        ]
                      ).map((tx) => (
                        <tr key={tx.reference} className="border-t border-[#E7E7E7]">
                          <td className="px-4 py-3 text-[14px] font-medium tracking-[-0.28px] text-black">
                            {tx.reference}
                          </td>
                          <td className="px-3 py-3 text-[14px] tracking-[-0.28px] text-[#242424]">
                            {tx.type}
                          </td>
                          <td
                            className={`px-3 py-3 text-[14px] font-medium tracking-[-0.28px] ${
                              tx.amountTone === "credit" ? "text-[#0E8938]" : "text-black"
                            }`}
                          >
                            {tx.amount}
                          </td>
                          <td className="px-3 py-3 text-[14px] tracking-[-0.28px] text-[#242424]">
                            {tx.date}
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2">
                              <span
                                className={`inline-flex h-6 items-center rounded-full px-3 text-[14px] ${TX_STATUS_STYLES[tx.status]}`}
                              >
                                {tx.status}
                              </span>
                              <span className="min-w-0 flex-1" />
                              <button
                                type="button"
                                aria-label={`View ${tx.reference}`}
                                className="inline-flex size-[18px] shrink-0 items-center justify-center text-[#242424] hover:opacity-70 [&_svg]:size-[18px]"
                              >
                                <AttentionEyeIcon />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          ) : tab === "Investments" ? (
            <div className="space-y-6">
              {(() => {
                const summary = user.investmentSummary ?? DEFAULT_INVESTMENT_SUMMARY;
                const holdings =
                  user.investments && user.investments.length > 0
                    ? user.investments
                    : DEFAULT_INVESTMENTS;

                return (
                  <>
                    <div className="grid grid-cols-2 gap-y-4 rounded-2xl bg-[#F9F9F9] p-[18px] lg:grid-cols-4 lg:gap-y-0">
                      {(
                        [
                          {
                            label: "Invested (USD)",
                            value: summary.investedUsd,
                            note: summary.investedUsdNote,
                            noteClass: "text-[#505050]",
                          },
                          {
                            label: "Current value (USD)",
                            value: summary.currentUsd,
                            note: summary.currentUsdGain,
                            noteClass: "text-[#0E8938]",
                          },
                          {
                            label: "Invested (NGN)",
                            value: summary.investedNgn,
                            note: summary.investedNgnNote,
                            noteClass: "text-[#505050]",
                          },
                          {
                            label: "Current value (NGN)",
                            value: summary.currentNgn,
                            note: summary.currentNgnGain,
                            noteClass: "text-[#0E8938]",
                          },
                        ] as const
                      ).map((stat, index) => (
                        <div
                          key={stat.label}
                          className={`flex flex-col gap-1 ${
                            index === 0
                              ? "lg:pr-4"
                              : index === 3
                                ? "lg:border-l lg:border-[#E7E7E7] lg:pl-4"
                                : "lg:border-l lg:border-[#E7E7E7] lg:px-4"
                          }`}
                        >
                          <p className="text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                            {stat.label}
                          </p>
                          <p className="text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                            {stat.value}
                          </p>
                          <p
                            className={`text-[12px] leading-5 tracking-[-0.24px] ${stat.noteClass}`}
                          >
                            {stat.note}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex size-5 shrink-0 text-black [&_svg]:size-full">
                        <Chart2Icon />
                      </span>
                      <h3 className="text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                        Investments
                      </h3>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-[#E7E7E7]">
                      <table className="w-full min-w-[720px] border-collapse text-left">
                        <thead>
                          <tr className="bg-[#F9F9F9]">
                            <th className="w-[200px] px-4 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                              Investment
                            </th>
                            <th className="w-[120px] px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                              Principal
                            </th>
                            <th className="w-[130px] px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                              Value today
                            </th>
                            <th className="w-[110px] px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                              Maturity
                            </th>
                            <th className="px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {holdings.map((item) => (
                            <tr
                              key={`${item.name}-${item.meta}`}
                              className="border-t border-[#E7E7E7]"
                            >
                              <td className="px-4 py-3">
                                <p className="text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                                  {item.name}
                                </p>
                                <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                                  {item.meta}
                                </p>
                              </td>
                              <td className="px-3 py-3 text-[14px] tracking-[-0.28px] text-[#242424]">
                                {item.principal}
                              </td>
                              <td className="px-3 py-3 text-[14px] tracking-[-0.28px] text-[#242424]">
                                {item.valueToday}
                              </td>
                              <td className="px-3 py-3 text-[14px] tracking-[-0.28px] text-[#242424]">
                                {item.maturity}
                              </td>
                              <td className="px-3 py-3">
                                <span
                                  className={`inline-flex h-6 items-center rounded-full px-3 text-[14px] ${INVESTMENT_STATUS_STYLES[item.status]}`}
                                >
                                  {item.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                );
              })()}
            </div>
          ) : tab === "Purchases" ? (
            <div className="space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-5 shrink-0 text-black [&_svg]:size-full">
                  <TagIcon size={20} />
                </span>
                <h3 className="text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                  Purchases
                </h3>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#E7E7E7]">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#F9F9F9]">
                      <th className="w-[200px] px-4 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                        Product
                      </th>
                      <th className="w-[110px] px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                        Amount
                      </th>
                      <th className="min-w-[148px] px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                        Payment
                      </th>
                      <th className="w-[150px] px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                        Access link
                      </th>
                      <th className="px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(user.purchases && user.purchases.length > 0
                      ? user.purchases
                      : DEFAULT_PURCHASES
                    ).map((item) => (
                      <tr
                        key={`${item.product}-${item.meta}`}
                        className="border-t border-[#E7E7E7]"
                      >
                        <td className="px-4 py-3">
                          <p className="text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                            {item.product}
                          </p>
                          <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                            {item.meta}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-[14px] tracking-[-0.28px] text-[#242424]">
                          {item.amount}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`${purchasePaymentChipClass} ${PURCHASE_PAYMENT_STYLES[item.payment]}`}
                          >
                            {item.payment}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <p className="text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                            {item.accessTitle}
                          </p>
                          <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                            {item.accessNote}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E7E7] px-2.5 py-1.5 text-[12px] font-medium tracking-[-0.24px] text-[#242424] hover:bg-[#F9F9F9]"
                          >
                            <Send2Icon />
                            Resend
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : tab === "Support" ? (
            <div className="space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-5 shrink-0 text-black [&_svg]:size-full">
                  <AttentionMessagesIcon />
                </span>
                <h3 className="text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                  Support tickets
                </h3>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#E7E7E7]">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#F9F9F9]">
                      <th className="w-[300px] px-4 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                        Ticket
                      </th>
                      <th className="w-[120px] px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                        Category
                      </th>
                      <th className="w-[120px] px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                        Assignee
                      </th>
                      <th className="px-3 py-2.5 text-[12px] font-medium tracking-[-0.24px] text-[#6C6C6C]">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {shownTickets.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-[13px] text-[#6C6C6C]">
                          {liveAccount && accountTickets === null
                            ? "Loading tickets…"
                            : "No support tickets yet."}
                        </td>
                      </tr>
                    ) : (
                      shownTickets.map((ticket) => (
                      <tr key={ticket.meta} className="border-t border-[#E7E7E7]">
                        <td className="px-4 py-3">
                          <p className="text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                            {ticket.title}
                          </p>
                          <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                            {ticket.meta}
                          </p>
                        </td>
                        <td className="px-3 py-3 text-[14px] tracking-[-0.28px] text-[#242424]">
                          {ticket.category}
                        </td>
                        <td className="px-3 py-3 text-[14px] tracking-[-0.28px] text-[#242424]">
                          {ticket.assignee}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex h-6 items-center rounded-full px-3 text-[14px] ${TICKET_STATUS_STYLES[ticket.status] || ""}`}
                            >
                              {ticket.status}
                            </span>
                            <span className="min-w-0 flex-1" />
                            <button
                              type="button"
                              aria-label={`View ${ticket.meta}`}
                              onClick={() => ticket.id && setOpenTicketId(ticket.id)}
                              className="inline-flex size-[18px] shrink-0 items-center justify-center text-[#242424] hover:opacity-70 [&_svg]:size-[18px]"
                            >
                              <AttentionEyeIcon />
                            </button>
                          </div>
                        </td>
                      </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {openTicketId ? (
                <TicketDrawer
                  ticketId={openTicketId}
                  onClose={() => setOpenTicketId("")}
                  onUpdated={() => {
                    void fetchAdminTickets(user.id).then(setAccountTickets).catch(() => undefined);
                  }}
                />
              ) : null}
            </div>
          ) : tab === "Activity" ? (
            <div className="space-y-6">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-5 shrink-0 text-black [&_svg]:size-full">
                  <ActivityIcon size={20} />
                </span>
                <h3 className="text-[16px] font-semibold leading-6 tracking-[-0.32px] text-black">
                  User activity
                </h3>
              </div>

              <div className="w-full">
                {(user.activity && user.activity.length > 0
                  ? user.activity
                  : DEFAULT_ACTIVITY
                ).map((event) => (
                  <div
                    key={`${event.title}-${event.detail}`}
                    className="flex items-center gap-3 border-t border-[#E7E7E7] py-3"
                  >
                    <span
                      className={`inline-flex shrink-0 rounded-full p-2 ${
                        event.badge === "Admin action"
                          ? "bg-[#FEF6E8] text-[#AD7311]"
                          : "bg-[#F9F9F9] text-[#242424]"
                      }`}
                    >
                      <ActivityEventIcon icon={event.icon} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-medium leading-5 tracking-[-0.28px] text-black">
                        {event.title}
                      </p>
                      <p className="mt-0.5 text-[12px] leading-5 tracking-[-0.24px] text-[#6C6C6C]">
                        {event.detail}
                      </p>
                    </div>
                    {event.badge ? (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-[#FEF6E8] px-2.5 py-0.5 text-[12px] font-medium tracking-[-0.24px] text-[#AD7311]">
                        {event.badge}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#EAECF0] bg-[#F9F9F9] px-4 py-10 text-center">
              <p className="text-[14px] font-medium text-[#101828]">{tab}</p>
              <p className="mt-1 text-[13px] text-[#667085]">
                This tab will be filled from Figma next.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
      )}
      {freezeOpen ? (
        <FreezeAccountModal
          userName={user.name}
          onClose={() => setFreezeOpen(false)}
          onConfirm={async ({ reason }) => {
            await updateUserStatus(user.id, "suspended", reason);
            const next = await fetchAdminUser(user.id);
            if (next) onUserUpdated?.(next);
          }}
        />
      ) : null}
      {unfreezeOpen ? (
        <UnfreezeAccountModal
          userName={user.name}
          frozenOn={user.freezeInfo?.frozenOn}
          reason={user.freezeInfo?.reason}
          onClose={() => setUnfreezeOpen(false)}
          onConfirm={async ({ note }) => {
            await updateUserStatus(user.id, "active", note);
            const next = await fetchAdminUser(user.id);
            if (next) onUserUpdated?.(next);
          }}
        />
      ) : null}
      {creditDebitOpen ? (
        <ManualCreditDebitModal
          user={user}
          onClose={() => setCreditDebitOpen(false)}
          onConfirm={async (payload) => {
            await adjustUserWallet(user.id, payload);
            const next = await fetchAdminUser(user.id);
            if (next) onUserUpdated?.(next);
          }}
        />
      ) : null}
      {deletionOpen ? (
        <ProcessDeletionModal
          user={user}
          onClose={() => setDeletionOpen(false)}
        />
      ) : null}
    </>
  );
}
