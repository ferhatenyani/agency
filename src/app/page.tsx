import { CookieConsent } from "@/components/CookieConsent";
import { Loader } from "@/components/Loader";
import { PillNav, TopBar } from "@/components/Navigation";
import { PixelCurtain } from "@/components/pixels/PixelCurtain";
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
        {/* dark showreel dissolves into the light page as it scrolls away */}
        <div className="h-[clamp(110px,14vw,220px)]">
          <PixelCurtain mode="uncover" seed={11} />
        </div>
        <Services />
        <Work />
        <Process />
        <StackMarquee />
        {/* pixel curtain down into the dark contact footer */}
        <div className="mt-[clamp(40px,6vw,80px)] h-[clamp(110px,14vw,220px)]">
          <PixelCurtain mode="cover" seed={17} />
        </div>
      </main>
      <Contact />
      <PillNav />
      <CookieConsent />
    </>
  );
}
