"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  fetchAcademySettings,
  fetchAdminPreviews,
  saveAcademySettings,
  saveAdminPreviews,
  type AdminPreview,
} from "@/lib/admin-academy-api";

type DraftPreview = {
  key: string;
  id?: string;
  title: string;
  youtubeVideoId: string;
  active: boolean;
};

function toDraft(row: AdminPreview, index: number): DraftPreview {
  return {
    key: row.id || `new-${index}`,
    id: row.id,
    title: row.title,
    youtubeVideoId: row.youtubeVideoId,
    active: row.active,
  };
}

export default function AcademyOpsPanel() {
  const [smmEmail, setSmmEmail] = useState("");
  const [smmFrom, setSmmFrom] = useState<"admin" | "env" | "unset">("unset");
  const [previews, setPreviews] = useState<DraftPreview[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingEmail, setSavingEmail] = useState(false);
  const [savingPreviews, setSavingPreviews] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchAcademySettings(), fetchAdminPreviews()])
      .then(([settings, rows]) => {
        if (cancelled) return;
        setSmmEmail(settings.smmEmail);
        setSmmFrom(settings.smmEmailFrom);
        setPreviews(rows.map(toDraft));
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load Academy settings");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSaveEmail(e: FormEvent) {
    e.preventDefault();
    setSavingEmail(true);
    setError("");
    setNotice("");
    try {
      const saved = await saveAcademySettings(smmEmail.trim());
      setSmmEmail(saved.smmEmail);
      setSmmFrom(saved.smmEmailFrom);
      setNotice(
        saved.smmEmail
          ? "Manager email saved. New payments and the daily removal digest will use it."
          : "Manager email cleared. Access emails stay off until one is set."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save email");
    } finally {
      setSavingEmail(false);
    }
  }

  async function onSavePreviews(e: FormEvent) {
    e.preventDefault();
    setSavingPreviews(true);
    setError("");
    setNotice("");
    try {
      const saved = await saveAdminPreviews(
        previews.map((row, index) => ({
          id: row.id,
          title: row.title.trim(),
          youtubeVideoId: row.youtubeVideoId.trim(),
          sortOrder: index + 1,
          active: row.active,
        }))
      );
      setPreviews(saved.map(toDraft));
      setNotice("Preview videos saved. Only active rows show on the Academy page.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save previews");
    } finally {
      setSavingPreviews(false);
    }
  }

  if (loading) return <p className="text-[14px] text-[#6C6C6C]">Loading Academy settings…</p>;

  return (
    <div className="space-y-4">
      {error ? <p className="text-[13px] text-red-600">{error}</p> : null}
      {notice ? <p className="text-[13px] text-[#067647]">{notice}</p> : null}

      <form onSubmit={onSaveEmail} className="rounded-xl border border-[#E7E7E7] bg-white p-5">
        <h3 className="font-dm text-[16px] font-semibold text-black">Social media manager</h3>
        <p className="mt-1 text-[13px] text-[#6C6C6C]">
          This address gets the new-access email after each payment, and the daily list of access to remove.
          {smmFrom === "env" ? " A server env value is in use until you save one here." : ""}
          {smmFrom === "unset" ? " None is set, so those emails are skipped." : ""}
        </p>
        <label className="mt-4 block text-[12px] font-medium text-[#344054]">
          Email
          <input
            type="email"
            value={smmEmail}
            onChange={(e) => setSmmEmail(e.target.value)}
            placeholder="name@glowbenexus.com"
            className="mt-1 w-full rounded-lg border border-[#E7E7E7] px-3 py-2 text-[14px]"
          />
        </label>
        <button
          type="submit"
          disabled={savingEmail}
          className="mt-4 rounded-lg bg-[#1E304C] px-3.5 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
        >
          {savingEmail ? "Saving…" : "Save email"}
        </button>
      </form>

      <form onSubmit={onSavePreviews} className="rounded-xl border border-[#E7E7E7] bg-white p-5">
        <h3 className="font-dm text-[16px] font-semibold text-black">Free preview videos</h3>
        <p className="mt-1 text-[13px] text-[#6C6C6C]">
          Public or unlisted YouTube videos embedded on the Academy page. Placeholder rows stay hidden until you
          replace the video ID and turn them on.
        </p>
        <div className="mt-4 space-y-3">
          {previews.map((row, index) => (
            <div key={row.key} className="grid gap-2 rounded-lg border border-[#F2F4F7] p-3 sm:grid-cols-[1fr_180px_auto_auto]">
              <input
                value={row.title}
                onChange={(e) =>
                  setPreviews((prev) =>
                    prev.map((item) => (item.key === row.key ? { ...item, title: e.target.value } : item))
                  )
                }
                placeholder="Title"
                className="rounded-lg border border-[#E7E7E7] px-3 py-2 text-[14px]"
              />
              <input
                value={row.youtubeVideoId}
                onChange={(e) =>
                  setPreviews((prev) =>
                    prev.map((item) =>
                      item.key === row.key ? { ...item, youtubeVideoId: e.target.value } : item
                    )
                  )
                }
                placeholder="YouTube video ID"
                className="rounded-lg border border-[#E7E7E7] px-3 py-2 text-[14px]"
              />
              <label className="inline-flex items-center gap-2 text-[13px] text-[#344054]">
                <input
                  type="checkbox"
                  checked={row.active}
                  onChange={(e) =>
                    setPreviews((prev) =>
                      prev.map((item) =>
                        item.key === row.key ? { ...item, active: e.target.checked } : item
                      )
                    )
                  }
                />
                Show
              </label>
              <button
                type="button"
                onClick={() => setPreviews((prev) => prev.filter((item) => item.key !== row.key))}
                className="text-[13px] font-medium text-[#B42318]"
              >
                Remove
              </button>
              <span className="sr-only">Preview {index + 1}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              setPreviews((prev) => [
                ...prev,
                { key: `new-${Date.now()}`, title: "", youtubeVideoId: "", active: true },
              ])
            }
            className="rounded-lg border border-[#E7E7E7] px-3.5 py-2 text-[13px] font-semibold text-[#1E304C]"
          >
            Add preview
          </button>
          <button
            type="submit"
            disabled={savingPreviews}
            className="rounded-lg bg-[#1E304C] px-3.5 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
          >
            {savingPreviews ? "Saving…" : "Save previews"}
          </button>
        </div>
      </form>
    </div>
  );
}
