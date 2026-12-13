import { CookieConsent } from "@/components/CookieConsent";
import { Loader } from "@/components/Loader";
import { PillNav, TopBar } from "@/components/Navigation";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Process, StackMarquee } from "@/components/sections/Process";
import { Services } from "@/components/sections/Services";
import { Showreel } from "@/components/sections/Showreel";
import { Work } from "@/components/sections/Work";

export default function Home() {
  return (
    <>
      <Loader />
      <TopBar />
      <main>
        <Hero />
        <Showreel />
        <Services />
        <Work />
        <Process />
        <StackMarquee />
      </main>
      <Contact />
      <PillNav />
      <CookieConsent />
    </>
  );
}
