/** Choices offered by the inquiry form, shared by the form and the server action that checks it. */

export const BUILDS = ["Brand and identity", "A website", "An online store", "A product or MVP", "AI and automation", "Not sure yet"] as const;

export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "Other"] as const;

/** Budget bands, in the chosen currency. Inquiries start at 500. */
export const BUDGETS = ["500 to 1,500", "1,500 to 5,000", "5,000 to 15,000", "15,000 or more", "Not sure yet"] as const;

export const TIMELINES = ["As soon as possible", "Within a month", "In 1 to 3 months", "Flexible"] as const;

export const MEETINGS = ["Video call", "Phone call", "Email is fine"] as const;

export type Field = "name" | "email" | "company" | "build" | "description" | "budget" | "currency" | "timeline" | "links" | "meeting";

export type InquiryState = {
  status: "idle" | "sent" | "error";
  message: string;
  errors?: Partial<Record<Field, string>>;
  name?: string;
};
