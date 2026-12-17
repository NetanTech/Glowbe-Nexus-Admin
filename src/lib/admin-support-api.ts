import { apiFetch } from "@/lib/auth-api";
import type { TicketPriority, TicketStatus } from "@/app/(dashboard)/support/components/support-data";

export type AdminTicket = {
  id: string;
  ticketId: string;
  title: string;
  userName: string;
  userEmail: string;
  initials: string;
  avatarColor: string;
  category: string;
  priority: TicketPriority;
  assignee: string;
  lastUpdate: string;
  status: TicketStatus;
  relatedRef?: string | null;
};

export type AdminTicketMessage = {
  id: string;
  author: "user" | "agent" | "system";
  name?: string;
  time: string;
  body: string;
  attachment?: { name: string; size: string };
};

export type AdminTicketDetail = AdminTicket & { messages: AdminTicketMessage[] };

export async function fetchAdminTickets(userId?: string) {
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : "";
  const payload = await apiFetch<{ tickets: AdminTicket[] }>(`/api/admin/support/tickets${query}`);
  return payload.data?.tickets ?? [];
}

export async function fetchAdminTicket(id: string) {
  const payload = await apiFetch<{ ticket: AdminTicketDetail }>(
    `/api/admin/support/tickets/${encodeURIComponent(id)}`
  );
  if (!payload.data?.ticket) throw new Error(payload.message || "Ticket not found");
  return payload.data.ticket;
}

export async function replyAdminTicket(id: string, body: string) {
  const payload = await apiFetch<{ ticket: AdminTicketDetail }>(
    `/api/admin/support/tickets/${encodeURIComponent(id)}/reply`,
    { method: "POST", body: { body } }
  );
  if (!payload.data?.ticket) throw new Error(payload.message || "Could not send the reply");
  return payload.data.ticket;
}

export async function updateAdminTicket(
  id: string,
  body: { status?: TicketStatus; priority?: TicketPriority; assignee?: "me" | "unassigned" }
) {
  const payload = await apiFetch<{ ticket: AdminTicketDetail }>(
    `/api/admin/support/tickets/${encodeURIComponent(id)}`,
    { method: "PATCH", body }
  );
  if (!payload.data?.ticket) throw new Error(payload.message || "Could not update the ticket");
  return payload.data.ticket;
}
