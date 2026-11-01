"use client";

import Link from "next/link";

/** Something broke while rendering a page: say so plainly and offer a retry. */
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="top" data-studio="flight" className="studio-flight grid min-h-svh place-items-center">
      <div className="container-studio flex flex-col items-start gap-8 py-32">
        <h1 className="type-display max-w-[16ch]" style={{ fontSize: "var(--text-display)" }}>
          Something went wrong on our side.
        </h1>
        <p className="max-w-[30rem] text-steel" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
          Try again, and if it keeps happening, the homepage still works.
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={reset}>
            Try again
          </button>
          <Link href="/" className="btn btn-secondary">
            Go to the homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
