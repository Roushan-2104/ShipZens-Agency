import type { Metadata } from "next";
import { Booking } from "@/components/contact/Booking";
import { InquiryForm } from "@/components/contact/InquiryForm";
import { SiteFooter } from "@/components/nav/SiteFooter";
import { SiteNav } from "@/components/nav/SiteNav";

export const metadata: Metadata = {
  title: "Talk to us",
  description: "Tell Shipzens where your recruiters lose time, or book a call. AI automations for staffing and recruitment agencies, built on the tools you already use.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <SiteNav />
      <main id="top">
        <section data-studio="editorial" className="studio-editorial" aria-labelledby="contact-title">
          <div className="container-studio grid grid-cols-12 gap-x-6 gap-y-14 pt-32 pb-20 md:pt-32 md:pb-20">
            <div className="col-span-12 md:col-span-5">
              <h1 id="contact-title" className="type-display" style={{ fontSize: "var(--text-display)" }}>
                Tell us where your recruiters lose time.
              </h1>
              <p className="mt-8 max-w-[28rem] text-ink-2" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
                Two short steps. We read every message ourselves and reply by email with the workflow we&apos;d automate first.
              </p>
            </div>
            <div className="col-span-12 md:col-span-7">
              <InquiryForm />
            </div>
          </div>
        </section>

        <section id="book" data-studio="flight" className="studio-flight" aria-labelledby="book-title">
          <div className="container-studio pt-24 pb-24 md:pt-36 md:pb-32">
            <h2 id="book-title" className="type-display max-w-[18ch]" style={{ fontSize: "var(--text-display)" }}>
              Rather talk it through?
            </h2>
            <p className="mt-8 mb-12 max-w-[32rem] text-steel" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
              Pick a call that fits, then a time that suits you.
            </p>
            <Booking />
            <div className="mt-28">
              <SiteFooter />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
