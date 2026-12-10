"use server";

import { ATS_LIST, BUDGETS, BUILDS, CURRENCIES, type Field, type InquiryState, MEETINGS, TEAM_SIZES, TIMELINES } from "./options";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Check a project inquiry and send it to the studio inbox through Resend.
 * Needs RESEND_API_KEY and INQUIRY_TO (and optionally INQUIRY_FROM, a sender on a verified domain).
 * Without them, development logs the inquiry; production says plainly that the form is not connected.
 */
export async function sendInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  // Two quiet bot checks, both answered with a pretend success: a field people never see, and a
  // form sent faster than a person could fill it in (the page stamps when the form appeared).
  if (String(form.get("website_url") ?? "").trim()) return { status: "sent", message: "" };
  // A missing stamp is let through (the honeypot still applies), so nobody is turned away silently.
  const started = Number(form.get("started"));
  if (started && Date.now() - started < 4000) return { status: "sent", message: "" };

  const get = (k: Field) => String(form.get(k) ?? "").trim();
  const data = {
    name: get("name"),
    email: get("email"),
    company: get("company"),
    build: get("build"),
    description: get("description"),
    team: get("team"),
    ats: get("ats"),
    budget: get("budget"),
    currency: get("currency") || "USD",
    timeline: get("timeline"),
    links: get("links"),
    meeting: get("meeting"),
  };

  const errors: Partial<Record<Field, string>> = {};
  if (!data.name || data.name.length > 120) errors.name = "Please tell us your name.";
  if (!EMAIL.test(data.email) || data.email.length > 200) errors.email = "Please enter an email address we can reply to.";
  if (!data.company || data.company.length > 160) errors.company = "Please tell us your agency's name.";
  if (!(BUILDS as readonly string[]).includes(data.build)) errors.build = "Please choose what to automate first.";
  if (data.description.length < 20) errors.description = "A sentence or two about the project, please (20 characters or more).";
  else if (data.description.length > 4000) errors.description = "Please keep the description under 4,000 characters.";
  if (!(TEAM_SIZES as readonly string[]).includes(data.team)) errors.team = "Please choose how many recruiters you have.";
  if (!(ATS_LIST as readonly string[]).includes(data.ats)) errors.ats = "Please choose your ATS.";
  if (!(BUDGETS as readonly string[]).includes(data.budget)) errors.budget = "Please choose a budget range.";
  if (!(CURRENCIES as readonly string[]).includes(data.currency)) errors.currency = "Please choose a currency.";
  if (!(TIMELINES as readonly string[]).includes(data.timeline)) errors.timeline = "Please choose a timeline.";
  if (data.links.length > 2000) errors.links = "Please keep the links under 2,000 characters.";
  if ((data.description.match(/https?:\/\//g) ?? []).length > 3) errors.description = "Please put links in the Links box in the next step.";
  if (!(MEETINGS as readonly string[]).includes(data.meeting)) errors.meeting = "Please choose how you would like to talk.";
  if (Object.keys(errors).length) return { status: "error", message: "Please check the highlighted fields.", errors };

  const text = [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Agency: ${data.company}`,
    `Recruiters: ${data.team}`,
    `ATS: ${data.ats}`,
    `Automate first: ${data.build}`,
    `Budget: ${data.budget}${data.budget === "Not sure yet" ? "" : ` ${data.currency}`}`,
    `Timeline: ${data.timeline}`,
    `Prefers: ${data.meeting}`,
    "",
    data.description,
    "",
    data.links ? `References:\n${data.links}` : "No reference links.",
  ].join("\n");

  const key = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_TO;
  if (!key || !to) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[inquiry] email is not configured, so this was logged, not sent:\n" + text);
      return { status: "sent", message: "", name: data.name };
    }
    return { status: "error", message: "Sorry, the form is not connected yet. Please try again a little later." };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.INQUIRY_FROM ?? "Shipzens website <onboarding@resend.dev>",
        to: [to],
        reply_to: data.email,
        subject: `New inquiry: ${data.build}, ${data.company} (${data.team} recruiters)`,
        text,
      }),
    });
    if (!res.ok) throw new Error(`Resend answered ${res.status}`);
  } catch (e) {
    console.error("[inquiry] sending failed", e);
    return { status: "error", message: "Something went wrong sending your message. Please try again." };
  }
  return { status: "sent", message: "", name: data.name };
}
