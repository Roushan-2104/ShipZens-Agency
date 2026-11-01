/**
 * Analytics, only with consent. PostHog loads after a visitor accepts, never before, and only
 * when NEXT_PUBLIC_POSTHOG_KEY is set. Without a key the site sets no cookies and shows no banner.
 */
import type { PostHog } from "posthog-js";

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com";
const STORE = "shipzens-consent";

export const analyticsEnabled = Boolean(KEY);

export type Consent = "granted" | "denied" | null;

let client: PostHog | null = null;
let loading = false;
const listeners = new Set<() => void>();

export function readConsent(): Consent {
  try {
    const v = window.localStorage.getItem(STORE);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function subscribeConsent(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Record the visitor's choice (null asks again) and start or stop analytics to match. */
export function setConsent(c: Consent) {
  try {
    if (c) window.localStorage.setItem(STORE, c);
    else window.localStorage.removeItem(STORE);
  } catch {
    // Storage blocked: the choice lasts for this page view only.
  }
  if (c === "granted") startAnalytics();
  else if (c === "denied") client?.opt_out_capturing();
  listeners.forEach((l) => l());
}

export function startAnalytics() {
  if (!KEY || loading) return;
  if (client) {
    client.opt_in_capturing();
    return;
  }
  loading = true;
  import("posthog-js").then(({ default: posthog }) => {
    posthog.init(KEY, {
      api_host: HOST,
      capture_pageview: "history_change",
      person_profiles: "identified_only",
      disable_session_recording: true,
      respect_dnt: true,
    });
    client = posthog;
    loading = false;
  });
}

/** Count an event. Never pass personal details (names, emails, message text). */
export function track(event: string, props?: Record<string, string | number | boolean>) {
  client?.capture(event, props);
}
