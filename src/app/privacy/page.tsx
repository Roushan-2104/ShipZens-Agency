import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What Shipzens collects through this website, why, who processes it, and the choices you have.",
  alternates: { canonical: "/privacy" },
};

// Describes what the site actually does today. Review it, and update it whenever the form, booking,
// analytics or hosting providers change.
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="1 November 2026">
      <p>
        Shipzens is an independent digital studio working from India. This policy explains what we collect through shipzens.com, why we
        collect it, and the choices you have. We do not sell personal data and we do not run advertising trackers.
      </p>

      <h2>What we collect</h2>
      <h3>When you send the project form</h3>
      <p>
        Your name, email address, company, what you want to build, your project description, budget range, timeline, any links you add and
        how you would like to talk. We use these details only to reply to you and to discuss your project. The form is delivered to our inbox
        by our email provider, Resend.
      </p>
      <h3>When you book a call</h3>
      <p>
        Booking runs on Cal.com, which receives the details you enter there, such as your name, email address and chosen time. Cal.com handles
        them under its own privacy policy and shares the booking with us.
      </p>
      <h3>Analytics, only if you agree</h3>
      <p>
        If you accept analytics, we use PostHog to count which pages are visited and how the site is used, so we can improve it. This records
        things like the pages you view, your browser and device type and an approximate location derived from your IP address. We never send
        your name, email or messages to analytics. If you decline, analytics does not load at all.
      </p>
      <h3>Server logs</h3>
      <p>Our hosting provider keeps standard technical logs, such as IP addresses and request times, to keep the site secure and working.</p>

      <h2>Why we may use it</h2>
      <ul>
        <li>Replying to an inquiry or booking: to take the steps you ask for before any agreement, and our legitimate interest in answering.</li>
        <li>Analytics: your consent, which you can withdraw at any time.</li>
        <li>Server logs: our legitimate interest in running a secure website.</li>
      </ul>

      <h2>How long we keep it</h2>
      <p>
        Inquiries and booking details are kept for as long as we are in conversation or working together, and for a reasonable time after, unless
        you ask us to delete them sooner.
      </p>

      <h2>Who else handles it</h2>
      <p>
        Resend (email delivery), Cal.com (booking), PostHog (analytics, only with consent) and our hosting provider. Some of them may process
        data outside your country, under their own safeguards.
      </p>

      <h2 id="cookies">Cookies and similar storage</h2>
      <ul>
        <li>Your cookie choice is saved in your browser&apos;s local storage, so we don&apos;t ask on every visit.</li>
        <li>Analytics cookies are set only after you accept. You can change your choice with Cookie settings in the footer.</li>
        <li>The Cal.com booking calendar may set its own cookies when it loads.</li>
      </ul>

      <h2>Your choices and rights</h2>
      <p>
        You can ask to see, correct or delete the personal data we hold about you, object to how we use it, or withdraw consent. Send your
        request through the <Link href="/contact">contact page</Link>. You may also complain to the data protection authority where you live.
      </p>

      <h2>Changes</h2>
      <p>If we change how we handle data, we will update this page and the date at the top.</p>
    </LegalPage>
  );
}
