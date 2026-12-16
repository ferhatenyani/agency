import { CookieConsent } from "@/components/CookieConsent";
import { Loader } from "@/components/Loader";
import { PillNav, TopBar } from "@/components/Navigation";
import { PixelField } from "@/components/PixelField";
import { Recede } from "@/components/Recede";
import { SkipLink } from "@/components/SkipLink";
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
      <SkipLink />
      <main id="main">
        <Hero />
        <Showreel />
        <Recede z={1}>
          <Services />
        </Recede>
        <Recede z={2}>
          <div className="h-[clamp(56px,7vw,104px)]">
            <PixelField variant="band" seed={11} />
          </div>
          <Work />
        </Recede>
        <Recede z={3}>
          <Process />
          <StackMarquee />
        </Recede>
      </main>
      <Contact />
      <PillNav />
      <CookieConsent />
    </>
  );
}
