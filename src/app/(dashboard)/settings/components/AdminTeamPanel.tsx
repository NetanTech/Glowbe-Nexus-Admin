"use client";

import { useEffect, useRef, useState } from "react";
import {
  ADMIN_TEAM,
  ROLE_PERMISSIONS,
  type AdminMember,
} from "./settings-data";
import DeactivateAdminModal from "./DeactivateAdminModal";
import EditAdminDrawer from "./EditAdminDrawer";
import InviteAdminModal from "./InviteAdminModal";

function MoreIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="3.5" cy="8" r="1.25" fill="#344054" />
      <circle cx="8" cy="8" r="1.25" fill="#344054" />
      <circle cx="12.5" cy="8" r="1.25" fill="#344054" />
    </svg>
  );
}

function ShieldTickIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M7 1.8 2.8 3.6v3.2c0 2.5 1.7 4.2 4.2 4.9 2.5-.7 4.2-2.4 4.2-4.9V3.6L7 1.8Z"
        stroke="#0E8938"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="m5.2 7 1.2 1.2L8.9 5.7"
        stroke="#0E8938"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InfoCircleIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <circle cx="7" cy="7" r="5.2" stroke="#DD9316" strokeWidth="1.1" />
      <path d="M7 6.2V9.5" stroke="#DD9316" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="7" cy="4.5" r="0.7" fill="#DD9316" />
    </svg>
  );
}

function TickCircleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <circle cx="9" cy="9" r="7" stroke="#0E8938" strokeWidth="1.2" />
      <path
        d="m6 9 2 2 4-4"
        stroke="#0E8938"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseCircleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <circle cx="9" cy="9" r="7" stroke="#C1231D" strokeWidth="1.2" />
      <path
        d="m6.5 6.5 5 5M11.5 6.5l-5 5"
        stroke="#C1231D"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StatusChip({ status }: { status: AdminMember["status"] }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-[14px] ${
        status === "Active"
          ? "bg-[#E7F5EC] text-[#0E8938]"
          : "bg-[#FFFBE7] text-[#DD9316]"
      }`}
    >
      {status}
    </span>
  );
}

function RoleChip({ role }: { role: AdminMember["role"] }) {
  return (
    <span className="inline-flex rounded-full bg-[#F9F9F9] px-2.5 py-0.5 text-[12px] font-medium tracking-[-0.24px] text-[#344054]">
      {role}
    </span>
  );
}

export default function AdminTeamPanel({
  inviteOpen,
  onInviteOpenChange,
}: {
  inviteOpen: boolean;
  onInviteOpenChange: (open: boolean) => void;
}) {
  const [menuId, setMenuId] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminMember | null>(null);
  const [deactivating, setDeactivating] = useState<AdminMember | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuId) return;
    const onPointer = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuId(null);
    };
    window.addEventListener("mousedown", onPointer);
    return () => window.removeEventListener("mousedown", onPointer);
  }, [menuId]);

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-xl border border-[#E7E7E7] bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-[980px] w-full border-collapse text-left">
            <thead>
              <tr className="text-[14px] font-medium tracking-[-0.28px] text-[#6C6C6C]">
                <th className="px-5 py-3 font-medium">Admin</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Last sign-in</th>
                <th className="px-5 py-3 font-medium">2FA</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="w-16 px-5 py-3 font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {ADMIN_TEAM.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-[#E7E7E7] bg-white hover:bg-[#F9FAFB]"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white"
                        style={{ backgroundColor: item.avatarColor }}
                      >
                        {item.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="font-dm text-[14px] font-medium tracking-[-0.28px] text-black">
                          {item.name}
                        </p>
                        <p className="mt-0.5 font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
                          {item.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <RoleChip role={item.role} />
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                    {item.lastSignIn}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="inline-flex items-center gap-1.5 font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                      {item.twoFactor === "Not set up" ? (
                        <InfoCircleIcon />
                      ) : (
                        <ShieldTickIcon />
                      )}
                      {item.twoFactor}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusChip status={item.status} />
                  </td>
                  <td className="relative px-5 py-3.5">
                    <button
                      type="button"
                      aria-label={`Actions for ${item.name}`}
                      onClick={() => setMenuId((prev) => (prev === item.id ? null : item.id))}
                      className="inline-flex size-[30px] items-center justify-center rounded-lg hover:bg-[#F2F4F7]"
                    >
                      <MoreIcon />
                    </button>
                    {menuId === item.id ? (
                      <div
                        ref={menuRef}
                        className="absolute right-5 z-20 mt-1 w-44 overflow-hidden rounded-xl border border-[#E7E7E7] bg-white py-1 shadow-[0_12px_24px_rgba(16,24,40,0.12)]"
                      >
                        <button
                          type="button"
                          className="block w-full px-3.5 py-2.5 text-left font-dm text-[14px] tracking-[-0.28px] text-[#242424] hover:bg-[#F9F9F9]"
                          onClick={() => {
                            setMenuId(null);
                            setEditing(item);
                          }}
                        >
                          Edit admin
                        </button>
                        <button
                          type="button"
                          className="block w-full px-3.5 py-2.5 text-left font-dm text-[14px] tracking-[-0.28px] text-[#C1231D] hover:bg-[#FBE9E9]"
                          onClick={() => {
                            setMenuId(null);
                            setDeactivating(item);
                          }}
                        >
                          Deactivate
                        </button>
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-[#E7E7E7] bg-white">
        <div className="border-b border-[#E7E7E7] px-5 py-4">
          <h2 className="font-dm text-[16px] font-semibold tracking-[-0.32px] text-black">
            Role permissions
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-[720px] w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E7E7E7] text-[14px] font-medium tracking-[-0.28px] text-[#6C6C6C]">
                <th className="px-5 py-3 font-medium">Permission</th>
                <th className="w-[120px] px-5 py-3 text-center font-medium">Admin</th>
                <th className="w-[120px] px-5 py-3 text-center font-medium">Super Admin</th>
              </tr>
            </thead>
            <tbody>
              {ROLE_PERMISSIONS.map((row) => (
                <tr key={row.label} className="border-b border-[#E7E7E7] last:border-b-0">
                  <td className="px-5 py-2.5 font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                    {row.label}
                  </td>
                  <td className="px-5 py-2.5">
                    <span className="flex justify-center">
                      {row.admin ? <TickCircleIcon /> : <CloseCircleIcon />}
                    </span>
                  </td>
                  <td className="px-5 py-2.5">
                    <span className="flex justify-center">
                      {row.superAdmin ? <TickCircleIcon /> : <CloseCircleIcon />}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {inviteOpen ? (
        <InviteAdminModal
          onClose={() => onInviteOpenChange(false)}
          onConfirm={() => onInviteOpenChange(false)}
        />
      ) : null}

      {editing ? (
        <EditAdminDrawer
          member={editing}
          onClose={() => setEditing(null)}
          onSave={() => setEditing(null)}
          onDeactivate={() => {
            setDeactivating(editing);
            setEditing(null);
          }}
        />
      ) : null}

      {deactivating ? (
        <DeactivateAdminModal
          member={deactivating}
          onClose={() => setDeactivating(null)}
          onConfirm={() => setDeactivating(null)}
        />
      ) : null}
    </div>
  );
}
