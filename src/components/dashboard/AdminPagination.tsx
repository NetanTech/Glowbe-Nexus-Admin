"use client";

function ChevronLeftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M10 12 6 8l4-4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="m6 4 4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const DEFAULT_PAGES = ["1", "2", "3", "...", "1,248"] as const;

export default function AdminPagination({
  summary,
  pages = DEFAULT_PAGES,
  activePage = "1",
}: {
  summary: string;
  pages?: readonly string[];
  activePage?: string;
}) {
  return (
    <div className="flex flex-col gap-3 border-t border-[#E7E7E7] px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <p className="font-dm text-[13px] text-[#6C6C6C]">{summary}</p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D0D5DD] text-[#344054] hover:bg-[#F9FAFB]"
        >
          <ChevronLeftIcon />
        </button>
        {pages.map((page) => {
          const active = page === activePage;
          const isEllipsis = page === "...";
          return (
            <button
              key={page}
              type="button"
              disabled={isEllipsis}
              className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-[13px] font-medium ${
                active
                  ? "bg-[#17253B] text-white"
                  : isEllipsis
                    ? "cursor-default text-[#344054]"
                    : "border border-[#D0D5DD] text-[#344054] hover:bg-[#F9FAFB]"
              }`}
            >
              {page}
            </button>
          );
        })}
        <button
          type="button"
          aria-label="Next page"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D0D5DD] text-[#344054] hover:bg-[#F9FAFB]"
        >
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  );
}
