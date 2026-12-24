export type TicketStatus =
  | "Open"
  | "In progress"
  | "Awaiting user"
  | "Resolved"
  | "Closed";

export type TicketPriority = "High" | "Normal" | "Low";

export type SupportTicket = {
  id: string;
  ticketId: string;
  title: string;
  userName: string;
  initials: string;
  avatarColor: string;
  category: string;
  priority: TicketPriority;
  assignee: string;
  lastUpdate: string;
  status: TicketStatus;
};

export type TicketMessageKind = "user" | "support" | "internal";

export type TicketMessage = {
  id: string;
  author: string;
  initials: string;
  avatarColor: string;
  kind: TicketMessageKind;
  time: string;
  body: string;
};

export type TicketRelated = {
  title: string;
  meta: string;
};

export type TicketThreadDetail = {
  openedLabel: string;
  openedSubtitle?: string;
  userEmail: string;
  kyc: string;
  wallets: string;
  openTickets: string;
  statusOverride?: TicketStatus;
  assigneeOverride?: string;
  assigneeInitials?: string;
  related?: TicketRelated;
  messages: TicketMessage[];
  draftReply: string;
};

export const TICKET_STATUS_STYLES: Record<TicketStatus, string> = {
  Open: "bg-[#FFFBE7] text-[#E8C309]",
  "In progress": "bg-[#E8EEF6] text-[#2A446B]",
  "Awaiting user": "bg-[#FEF6E8] text-[#AD7311]",
  Resolved: "bg-[#E7F5EC] text-[#0E8938]",
  Closed: "bg-[#F9F9F9] text-[#6C6C6C]",
};

export const MESSAGE_KIND_STYLES: Record<TicketMessageKind, string> = {
  user: "bg-[#F9F9F9] text-[#6C6C6C]",
  support: "bg-[#E8EEF6] text-[#2A446B]",
  internal: "bg-[#FEF6E8] text-[#AD7311]",
};

export const MESSAGE_KIND_LABELS: Record<TicketMessageKind, string> = {
  user: "User",
  support: "Support",
  internal: "Internal note",
};

export const TICKET_STATUS_TABS = [
  { key: "Open" as const, label: "Open", count: "11", noun: "open tickets" },
  {
    key: "In progress" as const,
    label: "In progress",
    count: "7",
    noun: "in-progress tickets",
  },
  {
    key: "Awaiting user" as const,
    label: "Awaiting user",
    count: "5",
    noun: "awaiting-user tickets",
  },
  {
    key: "Resolved" as const,
    label: "Resolved",
    count: "214",
    noun: "resolved tickets",
  },
  { key: "Closed" as const, label: "Closed", count: "1,082", noun: "closed tickets" },
];

export const PRIORITY_STYLES: Record<TicketPriority, string> = {
  High: "bg-[#FBE9E9] text-[#D42620]",
  Normal: "bg-[#FEF6E8] text-[#AD7311]",
  Low: "bg-[#E7F6EC] text-[#0E8938]",
};

export const PRIORITY_FLAG: Record<TicketPriority, string> = {
  High: "#D42620",
  Normal: "#AD7311",
  Low: "#0E8938",
};

export const SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: "t1",
    ticketId: "#TCK-10501",
    title: "Withdrawal still under review",
    userName: "Isaac Adeyemi",
    initials: "IA",
    avatarColor: "#2A446B",
    category: "Withdrawals",
    priority: "High",
    assignee: "Unassigned",
    lastUpdate: "12m ago",
    status: "Open",
  },
  {
    id: "t2",
    ticketId: "#TCK-10498",
    title: "Course link not received",
    userName: "Chiamaka Obi",
    initials: "CO",
    avatarColor: "#0E8938",
    category: "Courses",
    priority: "High",
    assignee: "Amaka O.",
    lastUpdate: "40m ago",
    status: "Open",
  },
  {
    id: "t3",
    ticketId: "#TCK-10495",
    title: "How do I change my BVN?",
    userName: "Fatima Bello",
    initials: "FB",
    avatarColor: "#AD7311",
    category: "Verification",
    priority: "Normal",
    assignee: "Chidi E.",
    lastUpdate: "2h ago",
    status: "Open",
  },
  {
    id: "t4",
    ticketId: "#TCK-10490",
    title: "Daily growth looks lower today",
    userName: "Daniel Mensah",
    initials: "DM",
    avatarColor: "#6C6C6C",
    category: "Investments",
    priority: "Normal",
    assignee: "Unassigned",
    lastUpdate: "3h ago",
    status: "Open",
  },
  {
    id: "t5",
    ticketId: "#TCK-10487",
    title: "Cancel Premium mentorship",
    userName: "Sofia Martins",
    initials: "SM",
    avatarColor: "#D42620",
    category: "Mentorship",
    priority: "Low",
    assignee: "Amaka O.",
    lastUpdate: "5h ago",
    status: "Open",
  },
  {
    id: "t6",
    ticketId: "#TCK-10480",
    title: "Deposit pending for 2 days",
    userName: "Kwame Asante",
    initials: "KA",
    avatarColor: "#2A446B",
    category: "Deposits",
    priority: "High",
    assignee: "Chidi E.",
    lastUpdate: "1h ago",
    status: "In progress",
  },
  {
    id: "t7",
    ticketId: "#TCK-10472",
    title: "FX rate looks wrong on conversion",
    userName: "Ngozi Okeke",
    initials: "NO",
    avatarColor: "#0E8938",
    category: "Payments",
    priority: "Normal",
    assignee: "Amaka O.",
    lastUpdate: "4h ago",
    status: "In progress",
  },
  {
    id: "t8",
    ticketId: "#TCK-10461",
    title: "Need invoice for mentorship purchase",
    userName: "Rahul Patel",
    initials: "RP",
    avatarColor: "#AD7311",
    category: "Billing",
    priority: "Low",
    assignee: "Unassigned",
    lastUpdate: "6h ago",
    status: "In progress",
  },
  {
    id: "t9",
    ticketId: "#TCK-10455",
    title: "Can you confirm my bank details?",
    userName: "Amina Yusuf",
    initials: "AY",
    avatarColor: "#6C6C6C",
    category: "Withdrawals",
    priority: "Normal",
    assignee: "Chidi E.",
    lastUpdate: "1d ago",
    status: "Awaiting user",
  },
  {
    id: "t10",
    ticketId: "#TCK-10440",
    title: "Selfie failed on second attempt",
    userName: "Tunde Bakare",
    initials: "TB",
    avatarColor: "#D42620",
    category: "Verification",
    priority: "High",
    assignee: "Amaka O.",
    lastUpdate: "2d ago",
    status: "Awaiting user",
  },
  {
    id: "t11",
    ticketId: "#TCK-10482",
    title: "Withdrawal still under review",
    userName: "Isaac Adeyemi",
    initials: "IA",
    avatarColor: "#2A446B",
    category: "Withdrawals",
    priority: "Normal",
    assignee: "Amaka O.",
    lastUpdate: "25 Nov",
    status: "Resolved",
  },
  {
    id: "t12",
    ticketId: "#TCK-10207",
    title: "How is daily growth calculated?",
    userName: "Isaac Adeyemi",
    initials: "IA",
    avatarColor: "#2A446B",
    category: "Investments",
    priority: "Low",
    assignee: "Chidi E.",
    lastUpdate: "03 Nov",
    status: "Resolved",
  },
  {
    id: "t13",
    ticketId: "#TCK-10112",
    title: "Account access restored",
    userName: "Chiamaka Obi",
    initials: "CO",
    avatarColor: "#0E8938",
    category: "Account",
    priority: "Normal",
    assignee: "Amaka O.",
    lastUpdate: "12 Oct",
    status: "Closed",
  },
];

export function ticketPath(ticket: SupportTicket) {
  return `/support/${ticket.ticketId.replace(/^#/, "")}`;
}

export function findTicketByParam(param: string) {
  const normalized = param.replace(/^#/, "").toUpperCase();
  return (
    SUPPORT_TICKETS.find(
      (ticket) => ticket.ticketId.replace(/^#/, "").toUpperCase() === normalized,
    ) ?? SUPPORT_TICKETS.find((ticket) => ticket.id === param) ?? null
  );
}

const DEFAULT_THREAD: TicketThreadDetail = {
  openedLabel: "01 Dec, 09:20",
  userEmail: "user@example.com",
  kyc: "Approved",
  wallets: "$0.00 · ₦0",
  openTickets: "1",
  messages: [
    {
      id: "m1",
      author: "User",
      initials: "U",
      avatarColor: "#6C6C6C",
      kind: "user",
      time: "09:20",
      body: "Hello, I need help with this issue.",
    },
  ],
  draftReply: "",
};

export const TICKET_THREADS: Record<string, TicketThreadDetail> = {
  t1: {
    openedLabel: "01 Dec, 09:20",
    openedSubtitle: "#TCK-10501 · opened 01 Dec 2026, 09:20 by Isaac Adeyemi",
    userEmail: "isaac.adeyemi@gmail.com",
    kyc: "Approved",
    wallets: "$36,813.28 · ₦42,000",
    openTickets: "1",
    statusOverride: "In progress",
    assigneeOverride: "Amaka O.",
    assigneeInitials: "AO",
    related: {
      title: "WDR-55K90T2A · $1,500.00",
      meta: "Pending · 19h",
    },
    messages: [
      {
        id: "m1",
        author: "Isaac Adeyemi",
        initials: "IA",
        avatarColor: "#2A446B",
        kind: "user",
        time: "09:20",
        body: "Hi, I requested a withdrawal of $1,500.00 to my Chase account yesterday and it still shows 'Under review'. Could you check?",
      },
      {
        id: "m2",
        author: "Amaka O.",
        initials: "AO",
        avatarColor: "#AD7311",
        kind: "internal",
        time: "09:31",
        body: "First withdrawal to a new Chase account. KYC approved, no risk flags. Escalating to payments for approval today.",
      },
      {
        id: "m3",
        author: "Amaka O.",
        initials: "AO",
        avatarColor: "#0E8938",
        kind: "support",
        time: "09:34",
        body: "Hi Isaac, thanks for your patience. Your request WDR-55K90T2A is with our payments team and should be approved today. I'll update you here.",
      },
    ],
    draftReply:
      "Good news: your withdrawal has been approved and is now processing. Funds should arrive in 1-2 business days.",
  },
};

export function getTicketThread(ticket: SupportTicket): TicketThreadDetail {
  const detail = TICKET_THREADS[ticket.id];
  if (detail) return detail;
  return {
    ...DEFAULT_THREAD,
    userEmail: `${ticket.userName.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
    messages: [
      {
        id: "m1",
        author: ticket.userName,
        initials: ticket.initials,
        avatarColor: ticket.avatarColor,
        kind: "user",
        time: "09:20",
        body: `Hi, I need help with: ${ticket.title}`,
      },
    ],
  };
}

export type AnnouncementStatus = "Sent" | "Scheduled" | "Draft";

export type Announcement = {
  id: string;
  title: string;
  audience: string;
  channels: string[];
  timing: string;
  engagement: string;
  status: AnnouncementStatus;
  message?: string;
};

export const ANNOUNCEMENT_TABS = [
  { key: "Sent" as const, label: "Sent", count: "42", noun: "sent announcements" },
  {
    key: "Scheduled" as const,
    label: "Scheduled",
    count: "2",
    noun: "scheduled announcements",
  },
  { key: "Draft" as const, label: "Drafts", count: "3", noun: "drafts" },
];

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: "a1",
    title: "Platform maintenance on 6 Dec",
    audience: "All users · 12,480",
    channels: ["In-app", "Email"],
    timing: "30 Nov, 10:00",
    engagement: "68% opened",
    status: "Sent",
    message:
      "We'll be carrying out scheduled maintenance on Saturday 6 Dec from 01:00 to 03:00 WAT. Your balances and investments are safe, and daily growth will update as normal once we're back.",
  },
  {
    id: "a2",
    title: "New: Portfolio analytics",
    audience: "Investors · 4,312",
    channels: ["In-app", "Email"],
    timing: "24 Nov, 09:00",
    engagement: "71% opened",
    status: "Sent",
  },
  {
    id: "a3",
    title: "Group Mentorship live Q&A this week",
    audience: "Group mentorship · 318",
    channels: ["Email", "In-app"],
    timing: "20 Nov, 12:00",
    engagement: "82% opened",
    status: "Sent",
  },
  {
    id: "a4",
    title: "Balanced Growth: maturity reminder",
    audience: "Plan: Balanced · 1,904",
    channels: ["In-app"],
    timing: "12 Nov, 08:00",
    engagement: "64% opened",
    status: "Sent",
  },
  {
    id: "a5",
    title: "Holiday support hours",
    audience: "All users · 12,480",
    channels: ["In-app", "Email"],
    timing: "Sends 20 Dec, 09:00",
    engagement: "Scheduled",
    status: "Scheduled",
  },
  {
    id: "a6",
    title: "Q4 portfolio update",
    audience: "Investors · 4,312",
    channels: ["In-app", "Email"],
    timing: "Sends 05 Dec, 18:00",
    engagement: "Scheduled",
    status: "Scheduled",
  },
  {
    id: "a7",
    title: "New course: Risk Management Basics",
    audience: "All users · 12,480",
    channels: ["In-app", "Email"],
    timing: "Edited 2h ago",
    engagement: "Draft",
    status: "Draft",
  },
  {
    id: "a8",
    title: "Premium mentorship price update",
    audience: "Investors · 4,312",
    channels: ["In-app", "Email"],
    timing: "Edited yesterday",
    engagement: "Draft",
    status: "Draft",
  },
  {
    id: "a9",
    title: "Group Mentorship live Q&A this Friday",
    audience: "Group mentorship · 318",
    channels: ["Email", "In-app"],
    timing: "Edited 27 Nov",
    engagement: "Draft",
    status: "Draft",
  },
];

export function findAnnouncement(id: string) {
  return ANNOUNCEMENTS.find((item) => item.id === id) ?? null;
}
