"use client";

import { type ReactNode, useActionState, useEffect, useRef, useState } from "react";
import { sendInquiry } from "@/app/contact/actions";
import { ATS_LIST, BUDGETS, BUILDS, CURRENCIES, type Field, type InquiryState, MEETINGS, TEAM_SIZES, TIMELINES } from "@/app/contact/options";
import { track } from "@/lib/analytics";

const STEP_ONE: Field[] = ["name", "email", "company", "team", "ats", "build", "description"];
const initial: InquiryState = { status: "idle", message: "" };

function Row({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="field-label">
        {label}
        {hint ? <span className="field-hint"> {hint}</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * The inquiry from a staffing agency, in two short steps: the agency and its bottleneck, then the details.
 * Step one is checked in the browser before moving on; everything is checked again on the server.
 */
export function InquiryForm() {
  const [step, setStep] = useState<1 | 2>(1);
  const stepOne = useRef<HTMLDivElement>(null);
  const stepTwoTitle = useRef<HTMLHeadingElement>(null);
  const stepOneTitle = useRef<HTMLHeadingElement>(null);
  const started = useRef<HTMLInputElement>(null);

  // When the form appeared, for the server's too-fast-to-be-human check.
  useEffect(() => {
    if (started.current) started.current.value = String(Date.now());
  }, []);

  const [state, action, pending] = useActionState(async (prev: InquiryState, form: FormData) => {
    const next = await sendInquiry(prev, form);
    // A problem with something asked in step one: take the visitor back to it.
    if (next.errors && STEP_ONE.some((f) => next.errors?.[f])) setStep(1);
    // What was asked for and roughly how big, never who asked.
    if (next.status === "sent") track("inquiry_sent", { build: String(form.get("build")), team: String(form.get("team")), budget: String(form.get("budget")) });
    return next;
  }, initial);

  const err = (f: Field) => state.errors?.[f];
  const a11y = (f: Field) => ({ "aria-invalid": err(f) ? true : undefined, "aria-describedby": err(f) ? `${f}-error` : undefined });

  const toStepTwo = () => {
    const controls = stepOne.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea");
    for (const c of controls ?? []) {
      if (!c.checkValidity()) {
        c.reportValidity();
        return;
      }
    }
    setStep(2);
    requestAnimationFrame(() => stepTwoTitle.current?.focus());
  };

  if (state.status === "sent") {
    return (
      <div className="form-panel" role="status">
        <h2 className="type-display" style={{ fontSize: "var(--text-display-s)", lineHeight: 1.05 }}>
          Thank you{state.name ? `, ${state.name.split(" ")[0]}` : ""}.
        </h2>
        <p className="mt-4 max-w-[32rem] text-ink-2" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
          Your message is with us, and we&apos;ll reply by email. If you&apos;d rather talk sooner, book a call below.
        </p>
        <a href="#book" className="btn btn-secondary mt-8">
          Book a call
        </a>
      </div>
    );
  }

  return (
    <form action={action} className="form-panel">
      {/* People never see this field; bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website_url">Leave this empty</label>
        <input id="website_url" name="website_url" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {/* No value prop: React must not reset the stamp when the step changes. */}
      <input ref={started} type="hidden" name="started" />

      <p className="type-meta text-muted">Step {step} of 2</p>

      <div ref={stepOne} hidden={step !== 1} className="mt-3 flex flex-col gap-6">
        <h2 ref={stepOneTitle} tabIndex={-1} className="type-display outline-none" style={{ fontSize: "var(--text-display-s)", lineHeight: 1.05 }}>
          Your agency
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          <Row id="name" label="Your name" error={err("name")}>
            <input id="name" name="name" className="field-input" required maxLength={120} autoComplete="name" {...a11y("name")} />
          </Row>
          <Row id="email" label="Work email" error={err("email")}>
            <input id="email" name="email" type="email" className="field-input" required maxLength={200} autoComplete="email" {...a11y("email")} />
          </Row>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Row id="company" label="Agency name" error={err("company")}>
            <input id="company" name="company" className="field-input" required maxLength={160} autoComplete="organization" {...a11y("company")} />
          </Row>
          <Row id="team" label="How many recruiters?" error={err("team")}>
            <select id="team" name="team" className="field-input" required defaultValue="" {...a11y("team")}>
              <option value="" disabled>
                Choose one
              </option>
              {TEAM_SIZES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Row>
        </div>
        <div className="grid gap-6 md:grid-cols-2 md:items-end">
          <Row id="ats" label="Which ATS do you use?" error={err("ats")}>
            <select id="ats" name="ats" className="field-input" required defaultValue="" {...a11y("ats")}>
              <option value="" disabled>
                Choose one
              </option>
              {ATS_LIST.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Row>
          <Row id="build" label="What should we automate first?" error={err("build")}>
            <select id="build" name="build" className="field-input" required defaultValue="" {...a11y("build")}>
              <option value="" disabled>
                Choose one
              </option>
              {BUILDS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </Row>
        </div>
        <Row id="description" label="Where do your recruiters lose the most time?" error={err("description")}>
          <textarea
            id="description"
            name="description"
            className="field-input field-area"
            required
            minLength={20}
            maxLength={4000}
            rows={4}
            placeholder="What happens today, step by step, and roughly how many hours a week it takes."
            {...a11y("description")}
          />
        </Row>
        <div>
          <button type="button" className="btn btn-primary" onClick={toStepTwo}>
            Continue
          </button>
        </div>
      </div>

      <div hidden={step !== 2} className="mt-3 flex flex-col gap-6">
        <h2 ref={stepTwoTitle} tabIndex={-1} className="type-display outline-none" style={{ fontSize: "var(--text-display-s)", lineHeight: 1.05 }}>
          The details
        </h2>
        <div className="grid grid-cols-[1fr_8rem] gap-3">
          <Row id="budget" label="Budget" error={err("budget")}>
            <select id="budget" name="budget" className="field-input" required={step === 2} defaultValue="" {...a11y("budget")}>
              <option value="" disabled>
                Choose a range
              </option>
              {BUDGETS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </Row>
          <Row id="currency" label="Currency" error={err("currency")}>
            <select id="currency" name="currency" className="field-input" defaultValue="USD" {...a11y("currency")}>
              {CURRENCIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Row>
        </div>
        <Row id="timeline" label="When do you want to start?" error={err("timeline")}>
          <select id="timeline" name="timeline" className="field-input" required={step === 2} defaultValue="" {...a11y("timeline")}>
            <option value="" disabled>
              Choose one
            </option>
            {TIMELINES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Row>
        <Row id="links" label="Links" hint="(optional: your website, careers page, or a doc about your process)" error={err("links")}>
          <textarea id="links" name="links" className="field-input field-area" maxLength={2000} rows={3} {...a11y("links")} />
        </Row>
        <fieldset className="flex flex-col gap-3" aria-describedby={err("meeting") ? "meeting-error" : undefined}>
          <legend className="field-label">How would you like to talk?</legend>
          <div className="flex flex-wrap gap-2">
            {MEETINGS.map((m, i) => (
              <label key={m} className="field-choice">
                <input type="radio" name="meeting" value={m} defaultChecked={i === 0} className="sr-only" />
                <span>{m}</span>
              </label>
            ))}
          </div>
          {err("meeting") ? (
            <p id="meeting-error" className="field-error">
              {err("meeting")}
            </p>
          ) : null}
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? "Sending" : "Send it"}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setStep(1);
              requestAnimationFrame(() => stepOneTitle.current?.focus());
            }}
          >
            Back
          </button>
        </div>
        <p className="field-hint">We only use these details to reply to you.</p>
      </div>

      <p aria-live="polite" className={state.status === "error" ? "field-error mt-6" : "sr-only"}>
        {state.status === "error" ? state.message : ""}
      </p>
    </form>
  );
}
