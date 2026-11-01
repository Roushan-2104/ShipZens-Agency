import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The terms for using the Shipzens website: its content, the Lab concepts, third-party services and liability.",
  alternates: { canonical: "/terms" },
};

// Terms for using the website only. Client projects are covered by a separate written agreement.
// Review before launch; a governing-law clause is left out until the business decides where it is registered.
export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="1 November 2026">
      <p>These terms cover your use of shipzens.com. By using the site you agree to them.</p>

      <h2>The site and its content</h2>
      <p>
        The design, text, code, the Flightmark and the Shipzens name on this site belong to Shipzens. You may share links and quote short
        passages with credit, but please don&apos;t copy the site or its brand.
      </p>

      <h2>The Lab</h2>
      <p>
        Projects in the Lab are labelled for what they are. Work marked as a concept is our own exploration: unless stated otherwise it was not
        commissioned by, and is not affiliated with, the brands or businesses it reimagines. Their names and marks belong to their owners.
      </p>

      <h2>No offer or advice</h2>
      <p>
        Information on this site describes what we do; it is not a binding offer. Projects are agreed in a separate written proposal or contract.
        The automation demos run on sample data and illustrate how such systems work.
      </p>

      <h2>Other services</h2>
      <p>The site links to and embeds services run by others, such as Cal.com for booking. Their own terms apply when you use them.</p>

      <h2>Liability</h2>
      <p>
        We work to keep the site accurate and available, but it is provided as it is, without guarantees. To the extent the law allows, we are
        not liable for losses arising from using it.
      </p>

      <h2>Changes and contact</h2>
      <p>
        We may update these terms and will change the date above when we do. Questions are welcome through the{" "}
        <Link href="/contact">contact page</Link>.
      </p>
    </LegalPage>
  );
}
