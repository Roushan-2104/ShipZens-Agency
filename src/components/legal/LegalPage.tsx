import type { ReactNode } from "react";
import { SiteFooter } from "@/components/nav/SiteFooter";
import { SiteNav } from "@/components/nav/SiteNav";

/** A plain reading page for policies: editorial studio, one narrow column, the footer on night. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <SiteNav />
      <main id="top">
        <article data-studio="editorial" className="studio-editorial" aria-labelledby="legal-title">
          <div className="container-studio pt-36 pb-24 md:pt-48 md:pb-36">
            <h1 id="legal-title" className="type-display max-w-[18ch]" style={{ fontSize: "var(--text-display)" }}>
              {title}
            </h1>
            <p className="type-meta mt-6 text-muted">Last updated {updated}</p>
            <div className="legal mt-14 max-w-[42rem]">{children}</div>
          </div>
        </article>
        <div data-studio="flight" className="studio-flight">
          <div className="container-studio pt-20">
            <SiteFooter />
          </div>
        </div>
      </main>
    </>
  );
}
