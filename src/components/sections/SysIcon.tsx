import type { IconName } from "./systems-data";

/** Plain line glyphs for workflow steps, drawn for this site: no third-party logos. 24-unit grid. */
const PATHS: Record<IconName, string> = {
  mail: "M3.5 6h17v12h-17z M3.5 7l8.5 6 8.5-6",
  spark: "M12 3.5v4 M12 16.5v4 M3.5 12h4 M16.5 12h4 M6 6l2.8 2.8 M15.2 15.2L18 18 M18 6l-2.8 2.8 M8.8 15.2L6 18",
  tag: "M3.5 11.5v-8h8l9 9-8 8z M7.5 7.5h.01",
  doc: "M6 3.5h8.5l3.5 3.5v13.5H6z M14.5 3.5v3.5h3.5 M9 12h6 M9 15.5h4.5",
  check: "M5 12.5l4 4 10-10",
  chat: "M4 5h16v11H9.5L4 20z",
  form: "M4.5 4.5h15v15h-15z M8 9h8 M8 12.5h8 M8 16h4.5",
  globe: "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0z M3.5 12h17 M12 3.5c2.8 2.8 2.8 14.2 0 17 M12 3.5c-2.8 2.8-2.8 14.2 0 17",
  search: "M10.5 16.5a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M15 15l5 5",
  note: "M5.5 4h13v16h-13z M8.5 8h7 M8.5 11.5h7 M8.5 15h4",
  database: "M4.5 6c0-1.5 3.4-2.5 7.5-2.5s7.5 1 7.5 2.5-3.4 2.5-7.5 2.5S4.5 7.5 4.5 6z M4.5 6v12c0 1.5 3.4 2.5 7.5 2.5s7.5-1 7.5-2.5V6 M4.5 12c0 1.5 3.4 2.5 7.5 2.5s7.5-1 7.5-2.5",
  phone: "M5.5 4h3.5l1.8 4.5-2.3 1.4a10 10 0 0 0 5.6 5.6l1.4-2.3 4.5 1.8v3.5a1 1 0 0 1-1 1A15 15 0 0 1 4.5 5a1 1 0 0 1 1-1z",
  folder: "M3.5 6h6l2 2h9v11h-17z",
  download: "M12 4v11 M7.5 10.5L12 15l4.5-4.5 M5 20h14",
  scan: "M4 8.5V4h4.5 M15.5 4H20v4.5 M20 15.5V20h-4.5 M8.5 20H4v-4.5 M7 12h10",
  table: "M4 5h16v14H4z M4 10h16 M4 14.5h16 M10 5v14",
  bot: "M5.5 9h13v10h-13z M12 5v4 M9.5 13.5h.01 M14.5 13.5h.01 M9.5 16.5h5",
  forward: "M4 12h15 M14 7l5 5-5 5",
  bell: "M6.5 16v-5a5.5 5.5 0 1 1 11 0v5l1.5 1.5h-14z M10 20.5h4",
};

export function SysIcon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}
