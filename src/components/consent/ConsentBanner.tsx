"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { analyticsEnabled, readConsent, setConsent, startAnalytics, subscribeConsent } from "@/lib/analytics";

/**
 * Asks once whether we may use analytics cookies, with Accept and Decline given equal weight.
 * Shown only when analytics is configured; "Cookie settings" in the footer asks again.
 */
export function ConsentBanner() {
  // undefined on the server and before the browser has answered, so nothing flashes.
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => undefined);

  useEffect(() => {
    if (consent === "granted") startAnalytics();
  }, [consent]);

  if (!analyticsEnabled || consent !== null) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie choice"
      className="studio-flight fixed inset-x-4 bottom-4 border border-rule-night p-6 md:right-auto md:left-6 md:bottom-6 md:max-w-[26rem]"
      style={{ zIndex: "var(--z-modal)" }}
    >
      <p style={{ fontSize: "var(--text-small)", lineHeight: 1.5 }}>
        May we use cookies for anonymous analytics? They show us which pages help, and nothing else.{" "}
        <Link href="/privacy#cookies" className="underline underline-offset-2">
          Privacy policy
        </Link>
      </p>
      <div className="mt-5 flex gap-3">
        <button type="button" className="btn btn-secondary" style={{ height: 40 }} onClick={() => setConsent("granted")}>
          Accept
        </button>
        <button type="button" className="btn btn-secondary" style={{ height: 40 }} onClick={() => setConsent("denied")}>
          Decline
        </button>
      </div>
    </div>
  );
}

/** Opens the choice again. */
export function CookieSettings() {
  if (!analyticsEnabled) return null;
  return (
    <button type="button" className="nav-link w-fit text-left" onClick={() => setConsent(null)}>
      Cookie settings
    </button>
  );
}
