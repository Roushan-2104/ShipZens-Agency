import { FlightLayer } from "@/components/flight/FlightLayer";
import { Hero } from "@/components/hero/Hero";
import { SiteNav } from "@/components/nav/SiteNav";
import { Capabilities } from "@/components/sections/Capabilities";

export default function Home() {
  return (
    <>
      <SiteNav />
      <main id="top">
        <Hero />
        <Capabilities />
      </main>
      <FlightLayer />
    </>
  );
}
