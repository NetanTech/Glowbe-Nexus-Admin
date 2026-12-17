export type SettingsTab = "team" | "activity" | "account";

export type AdminRole = "Super Admin" | "Admin";
export type AdminStatus = "Active" | "Invited";
export type TwoFactorMethod = "Authenticator" | "SMS" | "Not set up";

export type AdminMember = {
  id: string;
  name: string;
  email: string;
  initials: string;
  avatarColor: string;
  role: AdminRole;
  lastSignIn: string;
  twoFactor: TwoFactorMethod;
  status: AdminStatus;
  addedOn: string;
  location?: string;
  sessions?: string;
  openItems?: string;
};

export type ActivityChange = {
  field: string;
  before: string;
  after: string;
};

export type ActivityEntry = {
  id: string;
  logId: string;
  time: string;
  actorId: string;
  actorName: string;
  actorRole: AdminRole;
  actorInitials: string;
  actorColor: string;
  action: string;
  target: string;
  targetDetail: string;
  ip: string;
  location: string;
  device: string;
  fullTime: string;
  effect?: string;
  changes?: ActivityChange[];
};

export const SETTINGS_TABS = [
  { key: "team" as const, label: "Admin team" },
  { key: "activity" as const, label: "Activity log" },
  { key: "account" as const, label: "My account" },
];

export const ROLE_PERMISSIONS = [
  {
    label: "Users, KYC review, freeze/unfreeze",
    admin: true,
    superAdmin: true,
  },
  {
    label: "Withdrawals and early-exit notices",
    admin: true,
    superAdmin: true,
  },
  {
    label: "Investment plans, catalogue, purchases",
    admin: true,
    superAdmin: true,
  },
  {
    label: "Announcements and support tickets",
    admin: true,
    superAdmin: true,
  },
  { label: "FX settings", admin: true, superAdmin: true },
  { label: "Manual credit/debit", admin: true, superAdmin: true },
  {
    label: "Financial reports and CSV exports",
    admin: false,
    superAdmin: true,
  },
  { label: "Activity log access", admin: false, superAdmin: true },
  { label: "Manage admins and roles", admin: false, superAdmin: true },
] as const;

export const ADMIN_TEAM: AdminMember[] = [
  {
    id: "adm-1",
    name: "Dr Takit Ayodeji",
    email: "takit@glowbenexus.com",
    initials: "TA",
    avatarColor: "#2A446B",
    role: "Super Admin",
    lastSignIn: "Today 07:38",
    twoFactor: "Authenticator",
    status: "Active",
    addedOn: "03 Jan 2025",
    location: "Lagos",
    sessions: "1 device",
  },
  {
    id: "adm-2",
    name: "Tolu Bakare",
    email: "tolu.bakare@glowbenexus.com",
    initials: "TB",
    avatarColor: "#1E304C",
    role: "Super Admin",
    lastSignIn: "Today 08:01",
    twoFactor: "Authenticator",
    status: "Active",
    addedOn: "12 Mar 2025",
    location: "Lagos",
    sessions: "2 devices",
  },
  {
    id: "adm-3",
    name: "Amaka Okafor",
    email: "amaka.okafor@glowbenexus.com",
    initials: "AO",
    avatarColor: "#0E8938",
    role: "Admin",
    lastSignIn: "Today 08:12",
    twoFactor: "Authenticator",
    status: "Active",
    addedOn: "22 Jun 2025",
    location: "Lagos",
    sessions: "1 device",
    openItems: "5 tickets · 2 KYC reviews",
  },
  {
    id: "adm-4",
    name: "Chidi Eze",
    email: "chidi.eze@glowbenexus.com",
    initials: "CE",
    avatarColor: "#DD9316",
    role: "Admin",
    lastSignIn: "Today 07:05",
    twoFactor: "SMS",
    status: "Active",
    addedOn: "14 Feb 2026",
    location: "Lagos",
    sessions: "2 devices",
    openItems: "3 tickets · 1 KYC review",
  },
  {
    id: "adm-5",
    name: "Bisi Ojo",
    email: "bisi.ojo@glowbenexus.com",
    initials: "BO",
    avatarColor: "#70829C",
    role: "Admin",
    lastSignIn: "—",
    twoFactor: "Not set up",
    status: "Invited",
    addedOn: "01 Dec 2026",
  },
];

export const ACTIVITY_LOG: ActivityEntry[] = [
  {
    id: "log-1",
    logId: "LOG-2026-1201-00942",
    time: "09:42:10",
    actorId: "adm-3",
    actorName: "Amaka Okafor",
    actorRole: "Admin",
    actorInitials: "AO",
    actorColor: "#0E8938",
    action: "withdrawal.approve",
    target: "WDR-55K90T2A",
    targetDetail: "withdrawal · WDR-55K90T2A",
    ip: "102.89.34.17",
    location: "Lagos, NG",
    device: "Chrome 131 on Windows",
    fullTime: "01 Dec 2026, 09:42:10 WAT",
    effect: "Effect: payout queued for Flutterwave.",
  },
  {
    id: "log-2",
    logId: "LOG-2026-1201-00918",
    time: "09:15:02",
    actorId: "adm-2",
    actorName: "Tolu Bakare",
    actorRole: "Super Admin",
    actorInitials: "TB",
    actorColor: "#1E304C",
    action: "catalogue.update_access_url",
    target: "Market Mastery · 6 months",
    targetDetail: "course_prices · Market Mastery · 6 months · USD",
    ip: "197.210.54.9",
    location: "Lagos, NG",
    device: "Chrome 131 on macOS",
    fullTime: "01 Dec 2026, 09:15:02 WAT",
    effect: "Effect: 447 existing purchases now show the new link. No emails were resent.",
    changes: [
      {
        field: "access_url",
        before: "drive.google.com/…/1Gx7kQ",
        after: "drive.google.com/…/1Hp2vR",
      },
      {
        field: "updated_at",
        before: "14 Oct 2026, 11:02",
        after: "01 Dec 2026, 09:15",
      },
    ],
  },
  {
    id: "log-3",
    logId: "LOG-2026-1201-00891",
    time: "08:51:47",
    actorId: "adm-4",
    actorName: "Chidi Eze",
    actorRole: "Admin",
    actorInitials: "CE",
    actorColor: "#DD9316",
    action: "kyc.override_approve",
    target: "KYC-77310 · Fatima Bello",
    targetDetail: "kyc · Fatima Bello",
    ip: "105.112.8.204",
    location: "Lagos, NG",
    device: "Safari 18 on iPhone",
    fullTime: "01 Dec 2026, 08:51:47 WAT",
  },
  {
    id: "log-4",
    logId: "LOG-2026-1201-00874",
    time: "08:30:19",
    actorId: "adm-3",
    actorName: "Amaka Okafor",
    actorRole: "Admin",
    actorInitials: "AO",
    actorColor: "#0E8938",
    action: "ticket.reply",
    target: "TCK-10482",
    targetDetail: "ticket · TCK-10482",
    ip: "102.89.34.17",
    location: "Lagos, NG",
    device: "Chrome 131 on Windows",
    fullTime: "01 Dec 2026, 08:30:19 WAT",
  },
  {
    id: "log-5",
    logId: "LOG-2026-1201-00851",
    time: "08:02:55",
    actorId: "adm-2",
    actorName: "Tolu Bakare",
    actorRole: "Super Admin",
    actorInitials: "TB",
    actorColor: "#1E304C",
    action: "wallet.manual_credit",
    target: "USR-012907 · +₦15,000.00",
    targetDetail: "wallet · USR-012907",
    ip: "197.210.54.9",
    location: "Lagos, NG",
    device: "Chrome 131 on macOS",
    fullTime: "01 Dec 2026, 08:02:55 WAT",
  },
  {
    id: "log-6",
    logId: "LOG-2026-1201-00822",
    time: "07:40:31",
    actorId: "adm-1",
    actorName: "Dr Takit Ayodeji",
    actorRole: "Super Admin",
    actorInitials: "TA",
    actorColor: "#2A446B",
    action: "plan.update",
    target: "Balanced Growth",
    targetDetail: "plan · Balanced Growth",
    ip: "41.58.112.6",
    location: "Abuja, NG",
    device: "Chrome 130 on macOS",
    fullTime: "01 Dec 2026, 07:40:31 WAT",
  },
  {
    id: "log-7",
    logId: "LOG-2026-1201-00798",
    time: "07:12:08",
    actorId: "adm-4",
    actorName: "Chidi Eze",
    actorRole: "Admin",
    actorInitials: "CE",
    actorColor: "#DD9316",
    action: "user.freeze",
    target: "USR-009144 · Aisha Musa",
    targetDetail: "user · Aisha Musa",
    ip: "105.112.8.204",
    location: "Lagos, NG",
    device: "Safari 18 on iPhone",
    fullTime: "01 Dec 2026, 07:12:08 WAT",
  },
];

export const ACCOUNT_NOTIFICATIONS = [
  { id: "n1", label: "Withdrawals waiting more than 12 hours", defaultOn: true },
  { id: "n2", label: "KYC checks needing manual review", defaultOn: true },
  { id: "n3", label: "FX feed or provider failures", defaultOn: true },
  { id: "n4", label: "Tickets assigned to me", defaultOn: true },
  { id: "n5", label: "Daily summary email", defaultOn: false },
] as const;

export const ACCOUNT_SESSIONS = [
  {
    id: "s1",
    device: "Chrome on macOS",
    detail: "Lagos · 197.210.54.9 · Active now",
    current: true,
    kind: "desktop" as const,
  },
  {
    id: "s2",
    device: "Safari on iPhone 15",
    detail: "Lagos · 105.112.8.204 · 2 hours ago",
    current: false,
    kind: "mobile" as const,
  },
];

export function findAdmin(id: string) {
  return ADMIN_TEAM.find((item) => item.id === id) ?? null;
}

export function findActivity(id: string) {
  return ACTIVITY_LOG.find((item) => item.id === id) ?? null;
}
