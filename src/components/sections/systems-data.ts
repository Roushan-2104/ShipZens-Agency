/**
 * The systems shown in Intelligent Systems. Each graph follows the real steps and tools of a
 * workflow we can set up; the copy is ours and the demo runs on sample data.
 */

export type IconName =
  | "mail" | "spark" | "tag" | "doc" | "check" | "chat" | "form" | "globe" | "search" | "note"
  | "database" | "phone" | "folder" | "download" | "scan" | "table" | "bot" | "forward" | "bell";

export type SysNode = { id: string; label: string; tool?: string; icon: IconName; col: number; row: number };

export type System = {
  id: string;
  tab: string;
  title: string;
  tools: string[];
  nodes: SysNode[];
  edges: [string, string][];
  /** The route one sample item takes through the graph, and what happens at each stop. */
  run: { id: string; says: string }[];
};

export const SYSTEMS: System[] = [
  {
    id: "triage",
    tab: "Inbox triage",
    title: "Every email sorted, the important ones already drafted.",
    tools: ["Gmail", "OpenAI", "Slack"],
    nodes: [
      { id: "in", label: "New email", tool: "Gmail", icon: "mail", col: 0, row: 2 },
      { id: "sort", label: "AI sorts it", icon: "spark", col: 1, row: 2 },
      { id: "sales", label: "Sales", icon: "tag", col: 2, row: 0 },
      { id: "support", label: "Support", icon: "tag", col: 2, row: 1 },
      { id: "finance", label: "Finance", icon: "tag", col: 2, row: 2 },
      { id: "internal", label: "Internal", icon: "tag", col: 2, row: 3 },
      { id: "promo", label: "Promotion", icon: "tag", col: 2, row: 4 },
      { id: "draft", label: "AI drafts", icon: "doc", col: 3, row: 1 },
      { id: "skip", label: "Mark as read", icon: "check", col: 3, row: 4 },
      { id: "gmail", label: "Draft in Gmail", tool: "Gmail", icon: "doc", col: 4, row: 1 },
      { id: "slack", label: "Heads-up", tool: "Slack", icon: "chat", col: 5, row: 1 },
    ],
    edges: [
      ["in", "sort"],
      ["sort", "sales"],
      ["sort", "support"],
      ["sort", "finance"],
      ["sort", "internal"],
      ["sort", "promo"],
      ["sales", "draft"],
      ["support", "draft"],
      ["finance", "draft"],
      ["internal", "draft"],
      ["promo", "skip"],
      ["draft", "gmail"],
      ["gmail", "slack"],
    ],
    run: [
      { id: "in", says: "A new email lands in Gmail." },
      { id: "sort", says: "AI sorts it into one of five kinds." },
      { id: "sales", says: "A sales enquiry, so it is labelled Sales." },
      { id: "draft", says: "AI drafts a reply." },
      { id: "gmail", says: "The draft waits in Gmail for your OK." },
      { id: "slack", says: "Your team gets a Slack heads-up." },
    ],
  },
  {
    id: "leads",
    tab: "Lead qualification",
    title: "New leads researched, saved and called back.",
    tools: ["Airtable", "OpenAI", "Tavily", "Vapi"],
    nodes: [
      { id: "form", label: "Website form", icon: "form", col: 0, row: 1 },
      { id: "site", label: "Read their site", icon: "globe", col: 1, row: 0 },
      { id: "linkedin", label: "Find LinkedIn", tool: "Tavily", icon: "search", col: 2, row: 1 },
      { id: "summary", label: "Lead summary", tool: "AI", icon: "note", col: 3, row: 0 },
      { id: "crm", label: "Save the lead", tool: "Airtable", icon: "database", col: 3, row: 2 },
      { id: "brief", label: "Call brief", tool: "AI", icon: "spark", col: 4, row: 1 },
      { id: "call", label: "Voice call", tool: "Vapi", icon: "phone", col: 5, row: 1 },
    ],
    edges: [
      ["form", "site"],
      ["site", "linkedin"],
      ["linkedin", "summary"],
      ["summary", "crm"],
      ["crm", "brief"],
      ["brief", "call"],
    ],
    run: [
      { id: "form", says: "A lead fills in your website form." },
      { id: "site", says: "Their website is read." },
      { id: "linkedin", says: "A web search finds their LinkedIn." },
      { id: "summary", says: "AI writes a short lead summary." },
      { id: "crm", says: "The lead is saved in Airtable." },
      { id: "brief", says: "AI writes a brief for the call." },
      { id: "call", says: "An AI voice assistant calls them back." },
    ],
  },
  {
    id: "invoices",
    tab: "Invoice capture",
    title: "Invoices and receipts, straight into a spreadsheet.",
    tools: ["Google Drive", "LlamaParse", "OpenAI", "Google Sheets"],
    nodes: [
      { id: "drive", label: "Drive folder", tool: "Google Drive", icon: "folder", col: 0, row: 1 },
      { id: "fetch", label: "Pick up each file", icon: "download", col: 1, row: 0 },
      { id: "parse", label: "Scan to text", tool: "LlamaParse", icon: "scan", col: 2, row: 1 },
      { id: "fields", label: "Pull out fields", tool: "AI", icon: "spark", col: 3, row: 0 },
      { id: "sheet", label: "New row", tool: "Google Sheets", icon: "table", col: 4, row: 1 },
    ],
    edges: [
      ["drive", "fetch"],
      ["fetch", "parse"],
      ["parse", "fields"],
      ["fields", "sheet"],
    ],
    run: [
      { id: "drive", says: "Invoices land in a Drive folder." },
      { id: "fetch", says: "Each new file is picked up." },
      { id: "parse", says: "A parser turns the scan into text." },
      { id: "fields", says: "AI pulls out fields like vendor, date and total." },
      { id: "sheet", says: "Each one becomes a row in Google Sheets." },
    ],
  },
  {
    id: "support",
    tab: "Support agent",
    title: "Support replies drafted from your own documents.",
    tools: ["Gmail", "OpenAI", "Pinecone", "Telegram"],
    nodes: [
      { id: "email", label: "New email", tool: "Gmail", icon: "mail", col: 0, row: 1 },
      { id: "check", label: "Support question?", tool: "AI", icon: "spark", col: 1, row: 1 },
      { id: "agent", label: "Support agent", tool: "AI", icon: "bot", col: 2, row: 0 },
      { id: "other", label: "Pass it on", icon: "forward", col: 2, row: 2 },
      { id: "docs", label: "Search your docs", tool: "Pinecone", icon: "search", col: 3, row: 0 },
      { id: "draft", label: "Draft the answer", tool: "Gmail", icon: "doc", col: 4, row: 0 },
      { id: "notify", label: "Ping you", tool: "Telegram", icon: "bell", col: 5, row: 1 },
    ],
    edges: [
      ["email", "check"],
      ["check", "agent"],
      ["check", "other"],
      ["agent", "docs"],
      ["docs", "draft"],
      ["draft", "notify"],
      ["other", "notify"],
    ],
    run: [
      { id: "email", says: "A customer emails your support address." },
      { id: "check", says: "AI checks it is a support question." },
      { id: "agent", says: "The support agent takes it." },
      { id: "docs", says: "It searches your own documents." },
      { id: "draft", says: "It drafts a reply in Gmail from what it found." },
      { id: "notify", says: "You get a Telegram message to review it." },
    ],
  },
];

/* ---- Layout, in SVG units ---- */

export const VIEW_W = 1000;
export const NODE_W = 152;
export const NODE_H = 46;
const ROW_H = 64;
const MAX_ROWS = 5;
export const VIEW_H = NODE_H + 20 + (MAX_ROWS - 1) * ROW_H;

export function layout(sys: System) {
  const maxCol = Math.max(...sys.nodes.map((n) => n.col));
  const maxRow = Math.max(...sys.nodes.map((n) => n.row));
  const padX = 8 + NODE_W / 2;
  const top = (VIEW_H - maxRow * ROW_H) / 2; // centre shorter graphs in the same frame
  const pos = new Map(sys.nodes.map((n) => [n.id, { x: padX + n.col * ((VIEW_W - 2 * padX) / maxCol), y: top + n.row * ROW_H }]));
  const edge = (a: string, b: string) => {
    const p = pos.get(a)!;
    const q = pos.get(b)!;
    if (Math.abs(p.x - q.x) < 1) {
      // Same column: drop straight down (or up) between the nodes.
      const dir = Math.sign(q.y - p.y);
      const y1 = p.y + (dir * NODE_H) / 2;
      const y2 = q.y - (dir * NODE_H) / 2;
      return `M ${p.x} ${y1} L ${q.x} ${y2}`;
    }
    const x1 = p.x + NODE_W / 2;
    const x2 = q.x - NODE_W / 2;
    const dx = (x2 - x1) / 2;
    return `M ${x1} ${p.y} C ${x1 + dx} ${p.y}, ${x2 - dx} ${q.y}, ${x2} ${q.y}`;
  };
  return { pos, edge };
}
