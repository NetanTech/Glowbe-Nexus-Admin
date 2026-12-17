"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  fetchAdminCourses,
  updateAdminCourse,
  type AdminCourse,
} from "@/lib/admin-academy-api";

export default function LiveCataloguePanel() {
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");
  const [savedId, setSavedId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchAdminCourses()
      .then((rows) => {
        if (!cancelled) setCourses(rows);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load courses");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSave(e: FormEvent<HTMLFormElement>, course: AdminCourse) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const price = Number(form.get("price"));
    const renewalRaw = String(form.get("renewalPrice") ?? "").trim();
    const renewalPrice = renewalRaw === "" ? null : Number(renewalRaw);
    const youtubePlaylistUrl = String(form.get("youtubePlaylistUrl") || "");
    const videoIds = String(form.get("videoIds") || "")
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    setSavingId(course.id);
    setSavedId("");
    setError("");
    try {
      const updated = await updateAdminCourse(course.id, {
        price,
        renewalPrice,
        youtubePlaylistUrl,
        videoIds,
      });
      if (updated) {
        setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        setSavedId(updated.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save course");
    } finally {
      setSavingId("");
    }
  }

  if (loading) return <p className="text-[14px] text-[#6C6C6C]">Loading catalogue…</p>;

  return (
    <div className="space-y-4">
      {error ? <p className="text-[13px] text-red-600">{error}</p> : null}
      {courses.map((course) => (
        <form
          key={`${course.id}:${course.currency}:${course.price}:${course.renewalPrice ?? ""}:${course.youtubePlaylistUrl}:${course.videoIds.join(",")}`}
          onSubmit={(e) => onSave(e, course)}
          className="rounded-xl border border-[#E7E7E7] bg-white p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-dm text-[16px] font-semibold text-black">{course.title}</h3>
              <p className="mt-1 text-[13px] text-[#6C6C6C]">
                {course.level}
                {course.accessType === "lifetime"
                  ? " · Lifetime"
                  : ` · ${course.accessDays}-day access`}
                {course.currency === "USD" ? " · Charged in USD" : " · Not priced in USD yet"}
              </p>
              {savedId === course.id ? (
                <p className="mt-1 text-[12px] font-medium text-[#067647]">
                  Saved. The next checkout and access email use these values.
                </p>
              ) : null}
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                course.viewerWarning
                  ? "bg-[#FFFAEB] text-[#B54708]"
                  : "bg-[#F2F4F7] text-[#475467]"
              }`}
            >
              {course.activeViewers} active viewers
              {course.viewerWarning ? " · near YouTube limit" : ""}
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block text-[12px] font-medium text-[#344054]">
              Price (USD)
              <input
                name="price"
                type="number"
                step="0.01"
                defaultValue={course.price}
                className="mt-1 w-full rounded-lg border border-[#E7E7E7] px-3 py-2 text-[14px]"
              />
            </label>
            <label className="block text-[12px] font-medium text-[#344054]">
              Renewal price (USD)
              <input
                name="renewalPrice"
                type="number"
                step="0.01"
                defaultValue={course.renewalPrice ?? ""}
                className="mt-1 w-full rounded-lg border border-[#E7E7E7] px-3 py-2 text-[14px]"
              />
            </label>
            <label className="block text-[12px] font-medium text-[#344054] sm:col-span-2">
              YouTube playlist URL
              <input
                name="youtubePlaylistUrl"
                type="url"
                defaultValue={course.youtubePlaylistUrl}
                className="mt-1 w-full rounded-lg border border-[#E7E7E7] px-3 py-2 text-[14px]"
              />
            </label>
            <label className="block text-[12px] font-medium text-[#344054] sm:col-span-2">
              Private video IDs (comma or space separated)
              <textarea
                name="videoIds"
                rows={2}
                defaultValue={course.videoIds.join(", ")}
                className="mt-1 w-full rounded-lg border border-[#E7E7E7] px-3 py-2 text-[14px]"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={savingId === course.id}
            className="mt-4 rounded-lg bg-[#1E304C] px-3.5 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
          >
            {savingId === course.id ? "Saving…" : "Save course"}
          </button>
        </form>
      ))}
    </div>
  );
}
