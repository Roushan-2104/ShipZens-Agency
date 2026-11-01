import { FlightLayer } from "@/components/flight/FlightLayer";
import { Hero } from "@/components/hero/Hero";
import { SiteNav } from "@/components/nav/SiteNav";
import { Capabilities } from "@/components/sections/Capabilities";
import { FlightPath } from "@/components/sections/FlightPath";
import { IntelligentSystems } from "@/components/sections/IntelligentSystems";

export default function Home() {
  return (
    <>
      <SiteNav />
      <main id="top">
        <Hero />
        <Capabilities />
        <FlightPath />
        <IntelligentSystems />
      </main>
      <FlightLayer />
    </>
  );
}
