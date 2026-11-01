"use client";

import { useState, useSyncExternalStore } from "react";
import { track } from "@/lib/analytics";

const CAL_USER = process.env.NEXT_PUBLIC_CAL_USERNAME;

const MEETINGS = [
  { slug: "discovery-call", name: "Discovery call", minutes: 20, line: "A first conversation about your idea." },
  { slug: "project-consultation", name: "Project consultation", minutes: 30, line: "Scope and timing for a defined project." },
  { slug: "detailed-discussion", name: "Detailed discussion", minutes: 45, line: "A working session on a larger build." },
];

const noop = () => () => {};
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/**
 * Book a call through Cal.com, which shows every slot in the visitor's own time zone.
 * Needs NEXT_PUBLIC_CAL_USERNAME and three event types with the slugs below.
 */
export function Booking() {
  const [sel, setSel] = useState(0);
  const tz = useSyncExternalStore(noop, zone, () => null);
  const m = MEETINGS[sel];

  return (
    <div>
      <ul className="grid gap-3 md:grid-cols-3" role="list">
        {MEETINGS.map((x, i) => (
          <li key={x.slug}>
            <button type="button" aria-pressed={i === sel} onClick={() => {
                setSel(i);
                track("booking_type_selected", { type: x.slug });
              }} className="meeting-card w-full text-left">
              <span className="flex items-baseline justify-between gap-4">
                <span className="text-[1.0625rem] font-medium">{x.name}</span>
                <span className="type-meta">{x.minutes} min</span>
              </span>
              <span className="mt-2 block text-steel" style={{ fontSize: "var(--text-small)" }}>
                {x.line}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-steel" style={{ fontSize: "var(--text-small)" }}>
        {tz ? `Times show in your time zone, ${tz.replace(/_/g, " ")}.` : "Times show in your own time zone."}
      </p>

      {CAL_USER ? (
        <iframe
          key={m.slug}
          title={`Book a ${m.name.toLowerCase()} with Shipzens`}
          src={`https://cal.com/${CAL_USER}/${m.slug}?embed=true&theme=dark&layout=month_view`}
          className="mt-6 h-[640px] w-full border border-rule-night bg-night"
          loading="lazy"
        />
      ) : (
        <div className="mt-6 border border-rule-night p-6 md:p-8">
          <p className="max-w-[36rem]">
            Online booking is being set up. Send the form above and we&apos;ll find a time together.
          </p>
        </div>
      )}
    </div>
  );
}
