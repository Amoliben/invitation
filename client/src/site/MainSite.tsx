/** Everything shown after "Open invitation". Loaded as a separate chunk while the guest views the envelope. */
import { useContent } from "../lib/content";
import type { Music } from "../lib/hooks";
import { About } from "../sections/About";
import { BackToTop } from "../sections/BackToTop";
import { Closing } from "../sections/Closing";
import { Countdown } from "../sections/Countdown";
import { Details } from "../sections/Details";
import { DressCode } from "../sections/DressCode";
import { Faq } from "../sections/Faq";
import { Films } from "../sections/Films";
import { Footer } from "../sections/Footer";
import { Gallery, PhotoMarquee } from "../sections/Gallery";
import { Gifts } from "../sections/Gifts";
import { GuestGallery } from "../sections/GuestGallery";
import { Hero } from "../sections/Hero";
import { Invitation } from "../sections/Invitation";
import { Locations } from "../sections/Locations";
import { MusicButton } from "../sections/MusicButton";
import { Navbar } from "../sections/Navbar";
import { Rsvp } from "../sections/Rsvp";
import { Schedule } from "../sections/Schedule";
import { Story } from "../sections/Story";
import { Wishes } from "../sections/Wishes";

export default function MainSite({ music }: { music: Music }) {
  const c = useContent();
  const on = c.sections;
  return (
    <div className="overflow-x-clip bg-background">
      <Navbar />
      <main>
        <Hero />
        {on.countdown && <Countdown />}
        {on.invitation && <Invitation />}
        {on.details && <Details />}
        {on.schedule && <Schedule />}
        {on.about && <About />}
        {on.story && <Story />}
        {on.films && <Films />}
        {on.gallery && <Gallery />}
        {on.marquee && <PhotoMarquee />}
        {on.locations && <Locations />}
        {on.dressCode && <DressCode />}
        {on.rsvp && <Rsvp />}
        {on.faq && <Faq />}
        {on.gifts && <Gifts />}
        {on.wishes && <Wishes />}
        {on.guestGallery && <GuestGallery />}
        {on.closing && <Closing />}
      </main>
      <Footer />
      <BackToTop aboveMusic={!!c.music} />
      {c.music && <MusicButton music={music} />}
    </div>
  );
}
