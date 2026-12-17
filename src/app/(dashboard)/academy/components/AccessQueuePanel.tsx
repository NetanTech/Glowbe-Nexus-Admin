"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchExpiredAccess,
  fetchPendingAccess,
  markAccessGranted,
  markAccessRemoved,
  type AccessQueueItem,
} from "@/lib/admin-academy-api";

type QueueKind = "pending" | "expired";

function QueueTable({
  kind,
  items,
  pendingId,
  onAction,
}: {
  kind: QueueKind;
  items: AccessQueueItem[];
  pendingId: string;
  onAction: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[#E7E7E7] px-4 py-10 text-center text-[14px] text-[#6C6C6C]">
        {kind === "pending" ? "No pending access requests." : "No expired access waiting for removal."}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[#E7E7E7]">
      <table className="min-w-full text-left text-[13px]">
        <thead className="bg-[#F9F9F9] text-[#6C6C6C]">
          <tr>
            <th className="px-4 py-3 font-medium">Buyer</th>
            <th className="px-4 py-3 font-medium">Google email</th>
            <th className="px-4 py-3 font-medium">Courses unlocked</th>
            <th className="px-4 py-3 font-medium">{kind === "pending" ? "Paid" : "Expired"}</th>
            <th className="px-4 py-3 font-medium">Action</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.purchaseId} className="border-t border-[#E7E7E7]">
              <td className="px-4 py-3">
                <p className="font-medium text-[#101828]">{item.buyerName}</p>
                <p className="text-[12px] text-[#667085]">{item.buyerEmail}</p>
              </td>
              <td className="px-4 py-3 font-medium text-[#101828]">{item.googleEmail || "-"}</td>
              <td className="px-4 py-3">
                <ul className="space-y-2">
                  {item.unlockedCourses.map((c) => (
                    <li key={c.id}>
                      <span className="font-medium text-[#101828]">{c.title}</span>
                      {c.playlistUrl ? (
                        <a
                          href={c.playlistUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-0.5 block text-[11px] text-[#2A446B] underline"
                        >
                          Playlist
                        </a>
                      ) : (
                        <span className="mt-0.5 block text-[11px] text-[#B54708]">Playlist not set</span>
                      )}
                      {c.videoIds.length ? (
                        <span className="mt-0.5 block font-mono text-[11px] text-[#475467]">
                          {c.videoIds.join(", ")}
                        </span>
                      ) : (
                        <span className="mt-0.5 block text-[11px] text-[#B54708]">
                          No video IDs yet. Add them on Catalogue.
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </td>
              <td className="px-4 py-3 text-[#667085]">
                {new Date(
                  kind === "pending" ? item.paidAt : item.expiresAt || item.paidAt
                ).toLocaleString()}
              </td>
              <td className="px-4 py-3">
                <button
                  type="button"
                  disabled={pendingId === item.purchaseId}
                  onClick={() => onAction(item.purchaseId)}
                  className="rounded-lg bg-[#1E304C] px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#162338] disabled:opacity-60"
                >
                  {pendingId === item.purchaseId
                    ? "Saving…"
                    : kind === "pending"
                      ? "Mark as granted"
                      : "Mark as removed"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AccessQueuePanel() {
  const [pending, setPending] = useState<AccessQueueItem[]>([]);
  const [expired, setExpired] = useState<AccessQueueItem[]>([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setError("");
    const [p, e] = await Promise.all([fetchPendingAccess(), fetchExpiredAccess()]);
    setPending(p);
    setExpired(e);
  }, []);

  useEffect(() => {
    let cancelled = false;
    reload()
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load queues");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  async function grant(id: string) {
    setBusyId(id);
    setError("");
    try {
      await markAccessGranted(id);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not mark granted");
    } finally {
      setBusyId("");
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    setError("");
    try {
      await markAccessRemoved(id);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not mark removed");
    } finally {
      setBusyId("");
    }
  }

  if (loading) return <p className="text-[14px] text-[#6C6C6C]">Loading access queues…</p>;

  return (
    <div className="space-y-8">
      {error ? <p className="text-[13px] text-red-600">{error}</p> : null}

      <section className="space-y-3">
        <div>
          <h2 className="font-dm text-[18px] font-semibold text-black">Pending queue</h2>
          <p className="mt-1 text-[13px] text-[#6C6C6C]">
            Add the Google email to every private video for the unlocked courses in YouTube Studio,
            then mark as granted.
          </p>
        </div>
        <QueueTable kind="pending" items={pending} pendingId={busyId} onAction={grant} />
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="font-dm text-[18px] font-semibold text-black">Expired queue</h2>
          <p className="mt-1 text-[13px] text-[#6C6C6C]">
            Remove the Google email from each private video, then mark as removed.
          </p>
        </div>
        <QueueTable kind="expired" items={expired} pendingId={busyId} onAction={remove} />
      </section>
    </div>
  );
}
