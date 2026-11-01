import Link from "next/link";
import { Flightmark } from "@/components/brand/Flightmark";
import { SiteNav } from "@/components/nav/SiteNav";

export default function NotFound() {
  return (
    <>
      <SiteNav />
      <main id="top" data-studio="flight" className="studio-flight hero-room grid min-h-svh place-items-center">
        <div className="container-studio flex flex-col items-start gap-8 py-32">
          <Flightmark className="h-auto w-16 text-steel" style={{ transform: "rotate(-24deg)" }} />
          <h1 className="type-display max-w-[14ch]" style={{ fontSize: "var(--text-display)" }}>
            This page has flown off.
          </h1>
          <p className="max-w-[30rem] text-steel" style={{ fontSize: "var(--text-lead)", lineHeight: 1.45 }}>
            The link may be old or mistyped. Everything else is where you left it.
          </p>
          <Link href="/" className="btn btn-primary">
            Back to the homepage
          </Link>
        </div>
      </main>
    </>
  );
}
