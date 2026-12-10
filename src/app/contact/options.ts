/** Choices offered by the inquiry form, shared by the form and the server action that checks it. */

/** The recruiting workflow a staffing agency wants automated first. */
export const BUILDS = [
  "Resume screening and shortlisting",
  "Interview scheduling and reminders",
  "Candidate follow-up and re-engagement",
  "ATS data entry and clean-up",
  "Timesheets, onboarding and client reporting",
  "Not sure yet: help us find it",
] as const;

/** How many recruiters the agency has. */
export const TEAM_SIZES = ["1 to 5", "6 to 15", "16 to 30", "31 to 50", "More than 50"] as const;

/** The applicant tracking system they run on. */
export const ATS_LIST = [
  "Bullhorn",
  "JobDiva",
  "Ceipal",
  "Loxo",
  "Crelate",
  "Recruit CRM",
  "JobAdder",
  "Zoho Recruit",
  "Another ATS",
  "No ATS yet (spreadsheets, email)",
] as const;

export const CURRENCIES = ["USD", "EUR", "GBP", "Other"] as const;

/** Budget bands, in the chosen currency. Builds start at 5,000; the lower band lets a smaller agency say so. */
export const BUDGETS = ["Under 5,000", "5,000 to 7,500", "7,500 to 15,000", "15,000 or more", "Not sure yet"] as const;

export const TIMELINES = ["As soon as possible", "Within a month", "In 1 to 3 months", "Flexible"] as const;

export const MEETINGS = ["Video call", "Phone call", "Email is fine"] as const;

export type Field = "name" | "email" | "company" | "build" | "description" | "team" | "ats" | "budget" | "currency" | "timeline" | "links" | "meeting";

export type InquiryState = {
  status: "idle" | "sent" | "error";
  message: string;
  errors?: Partial<Record<Field, string>>;
  name?: string;
};
