import { FlightLayer } from "@/components/flight/FlightLayer";
import { Hero } from "@/components/hero/Hero";
import { SiteNav } from "@/components/nav/SiteNav";
import { About } from "@/components/sections/About";
import { Capabilities } from "@/components/sections/Capabilities";
import { FlightPath } from "@/components/sections/FlightPath";
import { IntelligentSystems } from "@/components/sections/IntelligentSystems";
import { Lab } from "@/components/sections/Lab";
import { Landing } from "@/components/sections/Landing";

/** Who we are, for search engines and AI: only facts the site itself states. */
const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Shipzens",
  url: "https://shipzens.com",
  logo: "https://shipzens.com/brand/avatar-ink.svg",
  slogan: "Ideas in motion. Built to ship.",
  description: "An independent digital studio designing websites, building products and engineering AI systems.",
  address: { "@type": "PostalAddress", addressCountry: "IN" },
  areaServed: "Worldwide",
  knowsAbout: ["Brand and identity", "Web design", "Web development", "Product engineering", "AI automation"],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }} />
      <SiteNav />
      <main id="top">
        <Hero />
        <Capabilities />
        <FlightPath />
        <IntelligentSystems />
        <Lab />
        <About />
        <Landing />
      </main>
      <FlightLayer />
    </>
  );
}
