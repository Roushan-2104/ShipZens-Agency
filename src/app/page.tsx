import { FlightLayer } from "@/components/flight/FlightLayer";
import { Hero } from "@/components/hero/Hero";
import { SiteNav } from "@/components/nav/SiteNav";
import { Capabilities } from "@/components/sections/Capabilities";
import { FlightPath } from "@/components/sections/FlightPath";
import { IntelligentSystems } from "@/components/sections/IntelligentSystems";
import { About } from "@/components/sections/About";
import { Lab } from "@/components/sections/Lab";
import { Landing } from "@/components/sections/Landing";

export default function Home() {
  return (
    <>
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
